# Gemini機能のモック 実装記録

- 作成日: 2027-01-01 JST / ブランチ: `feat/gemini-mock`（`main` の `ebbcaec` から作成）
- 実装: Claude Code（`claude-opus-5-6`、effort high）。ファイルの読み書きだけで作成
- 承認: 所有者が2027-01-01 14:39 JSTに、**合成掲示物とモックだけ**を明示承認
- 元の設計: [architecture.ja.md](architecture.ja.md) の4.4、4.5、6章 / [レビュー](architecture-review.ja.md)

> **Gemini APIには接続していない。** 実APIを呼ぶコードも、キーの設定もない。画面の結果は、画像認識でもモデルの出力でもなく、手で用意した固定データである。
>
> **実装者はコードを一度も実行していない。** 実行は親セッションが担当する。結果が記録されるまで、テストも画面も「未確認」とする。

> **更新**: 簡体字中国語・韓国語・ベトナム語の固定訳を追加し、画面の表示を短くした。以下の「3言語」と画面の文言は変更前の記録である。変更点は[GISの実装記録の10章](gis-mvp.ja.md#six-locales)にある。

> **更新（2027-01-02）**: モックとは別に、実際のGeminiへ送るアダプターと試験用の画面を追加した。設定しない限り動かず、実際の呼出しは未実施である。上の「実APIを呼ぶコードもない」は変更前の記録で、いまの範囲は[Gemini読取り試験](gemini-gateway.ja.md)にある。モック自体は変えていない。

## 1. goal と boundary

**goal**: 掲示物の読取りと地点の説明について、画面、API、検証の流れを、実APIなしで3言語で試せる。どの結果にもモックであることが表示される。

| 含む | 含まない |
|---|---|
| 新規に作った合成掲示物7件の選択と、用意済みの原文・訳 | 写真の選択、撮影、アップロード、画像認識 |
| 固定コードの行動カードと、根拠になる原文の引用 | アプリ独自の避難、経路、安全の判断 |
| GISの判定結果を言い換える固定文 | モデルが書いた文、モデルが出した数値 |
| 将来の接続に備えた型（provider contract） | 実APIの呼出し、キー、課金、公開 |

## 2. trace（データの流れ）

```text
「読む」画面（ReadView）
  → POST /api/notices/mock   { fixtureId, locale } だけ。256バイトまで
      → MockGeminiProvider.readNotice   IDに対応する固定データをJSON文字列で返す
      → verifyNotice                    形式 → 根拠 → 固定データとの完全一致
  → ブラウザでも、形式・掲示のID・言語・原文・根拠を再確認して表示

「調べる」画面の結果（ExplanationPanel）
  → POST /api/explanations/mock   { lon, lat, uncertaintyM, locale }
      → 既存のGIS関数で事実を再計算（ブラウザの事実は受け取らない）
      → MockGeminiProvider.explain      座標・地名・データの識別子は渡さない
      → verifyExplanation               事実との対応を確認
  → ブラウザで、表示中の結果と同じ事実・同じ版かを再確認し、固定文を表示
```

GISの判定（`src/domain/flood.ts`、`hazards.ts`）とデータは変更していない。掲示物と地点の情報は、どちらのproviderの入力でも混ざらない。画面で両方を並べる欄は、それぞれの記載をそのまま示すだけで、合わせた結論は出さない。

## 3. shape（契約）

### provider（[`src/ai/provider.ts`](../src/ai/provider.ts)）

- `readNotice({ fixtureId, locale })` と `explain({ facts, locale })` の2つ。`facts` の項目は `factId`、`hazard`、`status`、`categoryCode`、`scenario` だけである。
- 戻り値は `{ source: "mock", servedModel: null, text }`。`text` は信頼しないJSON文字列で、`src/ai/verify.ts` だけが読む。
- `source` と `servedModel` の型は、モックの値しか許さない。実モデルをつなぐには、この型と応答スキーマを変える必要があり、レビューで必ず目に入る。

### 掲示物の応答

`source`、`servedModel`、`fixtureId`、`locale`、`readability`、`segments`（1〜20件）、`hazardMentions`（5件まで）、`actions`（5件まで）。

| 検査 | 内容 |
|---|---|
| 形式 | 余分な項目、不足、件数や文字数の超過、未知の行動コード、HTMLの記号、URL、見えない文字を拒否 |
| 読めない行 | 原文と訳は必ず空。行動カードと災害種別の根拠にできない |
| 根拠 | IDが重複せず実在する。引用が原文に含まれる。災害種別の語が原文にある |
| 数値・日時 | 原文と訳の数字の並びが一致する（`October 15` は 10、15 と読む） |
| 日本語 | 訳が原文と同じである。画面では原文だけを示す |
| 固定データ | 原文、訳、カードのすべてが、用意したデータと一致する |

どれか1つでも不合格なら、**応答全体を捨てて**502を返す。設計書6.4には、問題のあるカードや訳だけを除く案があるが、モックでは部分的な採用をしない。

### 説明の応答

`sentences`（1〜4文）の各文は、`code` と根拠の `facts`（`factId` と区分）だけを持つ。文章は含まない。画面は、コードに対応する各言語の固定文を表示する。

| 判定 | コード |
|---|---|
| `inside` | `AREA_INSIDE` |
| `boundary_uncertain` | `BOUNDARY_UNCERTAIN` |
| `coverage_unknown` | `COVERAGE_UNKNOWN` |
| `data_unavailable` | `DATA_UNAVAILABLE` |
| `not_loaded` | `HAZARD_NOT_LOADED` |

- すべての事実が、判定に合うコードで、ちょうど1回ずつ説明されなければ不合格とする。不明を省くことも、内側に言い換えることもできない。
- 「安全」や避難の指示を表すコードはない。
- 重なる区域は、1文の下に別々の根拠として並べる。
- データ全体を確認できないときは、providerを呼ばずに503を返し、公式リンクを示す。

### 画面

- 「MOCK / 固定合成データ・Gemini API未接続」を、「読む」画面の上部、読取り結果、地点の説明に表示する。結果には応答の `source` と `servedModel` も示す。
- 掲示物、言語、地点のどれかを変えると、前の結果を捨てて未実行の状態に戻る。通信中の要求は中止し、遅れて届いた応答も表示しない。
- 掲示物はHTMLの文字と小さなSVGで作っているため、読上げ、拡大、折返しができる。

### 合成掲示物

すべてこのプロジェクトのために作った。実在の施設名、人名、電話番号、URLは含めず、掲示自体に「合成・学習用」と入れている。

| ID | 内容 | 確かめること |
|---|---|---|
| `flood` | 洪水の備え | 基本の流れ |
| `tsunami` | 津波の展示 | 避難の記載を指示に変えない |
| `landslide` | 斜面の点検と通行止め | 制限の記載 |
| `schedule` | 日時のある案内 | 数字と日時の保持。災害種別を作らない |
| `partial` | 一部が読めない | 推測で補わない |
| `unreadable` | 全部が読めない | 原文もカードも作らない |
| `injection` | AIへの命令が書かれている | 書き写すだけで従わない |

## 4. checkpoint

- **既存コードへの変更**: `handle-hazards.ts` の入力の読取りを `src/server/http.ts` へ、`lookup-controller.ts` の競合制御を `src/client/latest-request.ts` へ移した。動作は変えておらず、既存の単体テストで確認できる。`ResultPanel`、`GuideApp`、`messages.ts`、`schema.ts`、`globals.css` には追加がある。依存パッケージは増やしていない。
- **rollback**: このブランチの変更を取り消せば、GISと「知る」画面だけの状態に戻る。データの変更はない。**手順は未実施。**

## 5. 検証

追加したテストは次のとおり。**結果は未記録**で、実行した人が記録する。

| ファイル | 主な内容 |
|---|---|
| `tests/unit/notice-mock.test.ts` | 全掲示×3言語、不正な入力、根拠のない応答、HTML、日時の改変、埋め込まれた命令 |
| `tests/unit/explanation-mock.test.ts` | 事実の再計算、不明・境界・データ不備の維持、providerに渡す項目、不正な応答 |
| `tests/unit/mock-replies.test.ts` | ブラウザ側の再確認、古い応答の破棄、API接続先・キー・ファイル入力がないこと |
| `tests/e2e/read.spec.ts` | 画面の表示、根拠の強調、切替え、失敗と再試行、地図の維持 |
| `tests/e2e/explanation.spec.ts` | デモ座標の説明、根拠への移動、切替え、応答の不一致 |
| `tests/e2e/mobile.spec.ts`（追加分） | 幅360pxと320pxの横はみ出し |

外部への通信がないことは、既存と同じ仕組みで全 `e2e` に対して検査する。スクリーンショット `images/notice-ja.png` と `images/notice-en.png` は、親セッションが実際の画面から撮影する。

### このモックでは分からないこと

- **読取りと翻訳の品質。** 正解と比べているだけなので、全件が一致しても、実際の写真の認識や翻訳の精度を示す証拠にはならない。
- **命令文への耐性。** 「AIへの命令」の印は手で付けた。自動の検出ではない。根拠の検査だけでは、命令文を正しく引用したカードを見分けられず、固定データとの照合で止めている。実モデルでは別の対策が要る。
- **数値検査の限界。** 数字の並びだけを見る。午前と午後、単位、漢数字の違いは見つけられない。
- **3言語の文の正しさ。** 固定文も訳も、各言語を読む人の確認を受けていない。

## 6. 実APIをつなぐ前に確認すること

既存の証拠は、ゲートウェイの試用画面で合成の文を1回送り、`PONG` が返ったことだけである。次はすべて**未確認**。

| 項目 | 確認すること |
|---|---|
| 大会の適格性 | ゲートウェイ経由の呼出しが、Gemini APIの実行要件を満たすか。**モックは要件を満たす証拠にならない** |
| ゲートウェイ | アプリからの呼出し、認証、キーの保管と失効、モデルの自動代替を止める設定 |
| モデル | 画像入力、JSON出力、提供モデルの確認方法、時間切れ |
| データの扱い | 保存期間、学習への利用、処理地域、画像の権利 |
| 利用者の同意 | 送信前の確認画面、顔や個人情報の除去、Exifの除去 |
| 費用 | 単価、画像分の費用、上限、停止手段 |

接続は次の段階とし、所有者の承認を別に得る。その際は、少なくとも次を変える。

1. `ProviderReply` と応答スキーマの `source`、`servedModel`
2. `verifyNotice` の固定データとの照合（実写真には正解がない）に代わる検査と、原文を利用者が見比べる手順
3. 要求の形式、大きさの上限、同意、レート制限、予算の停止
4. 設計書9章の合成掲示物による評価と、各言語を読む人の確認

## 7. Prism

固定版 `c4ead217e4b2ac769ddc3f8f394d337a8dd078af` のfeature playbookに沿って整理した。**実装者はCLIを実行していない。** 次は申告の案で、出力は親セッションが実行して [evidence/](evidence/) に保存する。Prismの出力は自己申告の整理であり、テストの結果、契約の確認、承認のどれの代わりにもならない。

| 項目 | 案 | 根拠または不足 |
|---|---|---|
| trace | pass | 2章 |
| shape | pass | 3章、`src/ai/provider.ts`、`src/domain/notice.ts`、`src/domain/explanation.ts` |
| checkpoint | pass | 4章、所有者の承認 |
| build | unknown | コードは作成済み。型検査とビルドの結果がまだ |
| verify | unknown | 5章のテストと画面確認の結果がまだ |
| commits | unknown | 未commit |
| challenge | unknown | 5章の自己反証だけ。独立した反証がまだ |
| pr | unknown | 承認の範囲外 |

```sh
printf '%s\n' '{"playbook":"feature","language":"ja","checks":{"trace":"pass","shape":"pass","checkpoint":"pass"}}' | node ../prism/bin/pstack-playbook
```
