# GIS・地図MVP 実装記録

- 作成日: 2027-01-01 JST / ブランチ: `feat/gis-map-mvp`
- 実装: Claude Code（`claude-opus-5-6`、effort high）。ファイルの読み書きだけで作成
- 承認: 所有者が2027-01-01 13:14 JSTに、GIS・地図の範囲だけを明示承認
- 元の設計: [architecture.ja.md](architecture.ja.md) / [レビュー](architecture-review.ja.md) / [既存の証拠](evidence/)

**実装者はコードを一度も実行していない。** 実行は親セッションが担当する。執筆中に、親が生成したデータと `node_modules` がこのディレクトリに現れたため、そのファイルは読んで確認した。コマンドの出力は受け取っていないので、「6. 検証」では残っているファイルから分かることだけを書き、ほかは「結果未受領」とする。最終版のコードで全項目を実行し直し、実行した人が結果を記録する。

## 1. goal と boundary

**goal**: 平時に、帷子川の洪水浸水想定（想定最大規模）と選んだ地点の重なりを、出典・版・不確かさと一緒に3言語で確かめられる。外部への通信なしで動く。

完了の条件は次のすべて。

1. `data:check`、`typecheck`、`test`、`test:pipeline`、`test:data`、`build`、`e2e` が成功する
2. 実データの固定1,000点で、判定が `tests/support/oracle.ts` の別実装と一致する
3. 区域がない地点、範囲外、境界付近、データ破損のどれでも、深さや「浸水しない」を表示しない

| 含む | 含まない |
|---|---|
| 帷子川1河川、想定最大規模の1想定 | 他の河川、計画規模、内水、高潮、地震 |
| 作業範囲 `[139.60, 35.425, 139.675, 35.485]` | 横浜市全域、区全体の収録を示すこと |
| 行政界の背景、凡例、地点の選択、結果カード | 道路、避難経路、避難場所、住所検索、現在地 |
| 津波・土砂は `not_loaded` と公式リンク | 津波・土砂の判定 |
| 固定文の日本語・やさしい日本語・英語 | Gemini、掲示物の読取り、AIによる文章 |
| ローカルでの動作 | 公開、提出、課金、既存のSmall Yokohama素材 |

## 2. trace（データの流れ）

```text
../gis-input/*.zip（リポジトリ外、SHA-256固定）
data/audit/flood-topology-audit.json（形状検査の証拠、SHA-256固定）
  → pipeline/build_gis.py（検査・抽出。頂点は変更しない）
      → data/lookup/flood-lookup.json       判定用。全3,458地物（不正な81地物に印）
      → public/data/flood-render.geojson    表示用。範囲と外接矩形が重なる918地物から不正な40を除いた878地物
      → public/data/admin-render.geojson    表示用の行政界と区名の位置
      → data/manifest/release.json          出典、版、ハッシュ、デモ座標
  → src/server/load-release.ts（3ファイルのハッシュとスキーマを確認）
      → POST /api/hazards → 結果カード
      → / （確認できたときだけ地図を表示）
```

### 出典

| | 洪水浸水想定区域 | 行政区域（背景だけ） |
|---|---|---|
| データ | 国土数値情報 A31a 2024年度 | 国土数値情報 N03 2026-01-01 |
| 出典ページ | <https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31a-2024.html> | <https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html> |
| 取得日 | 2027-01-01 | 2027-01-01 |
| ZIPのSHA-256 | `bc693b1d4c738bf4452e8b68847ae1818dc29594588a62f4db78b5fd53f7bc9a` | `27ab5aa2982fc6fe81e9c0b08ca75d18177e8228527b2e602ce803e681e7e561` |
| 使うファイル | `A31a-20-24_14_1400010001_10.geojson` | `N03-20260101_14.geojson` |
| 座標系 | EPSG:6668（JGD2011） | EPSG:6668（JGD2011） |
| 利用条件 | CC BY 4.0 / [利用規約](https://nlftp.mlit.go.jp/ksj/other/agreement_01.html) | 同左 |
| 加工 | 範囲の抽出、属性の整理 | 横浜市の抽出、属性の整理、区名の位置の計算 |

- 深さの区分は[公式コード表](https://nlftp.mlit.go.jp/ksj/gml/codelist/water_depth_code.xlsx)（SHA-256 `6d2d0ea50cdf5909b9729d92d18139c4f054e6384c5929f1b74694aef37ba700`）による。元データに含まれるのは1〜4である。
- N03の出典ページには、原典が国土地理院・総務省の資料であることと、測量法の承認番号「R 7JHf 351」の記載がある。これは出典側の記載で、**このアプリが承認を得たという意味ではない**。公開前の手続きの要否は未確認である。
- 取得、ハッシュ、件数、ライセンス、コード表の確認は親セッションの報告に基づく。実装時には再確認していない。パイプラインはハッシュ、件数、区分別件数が報告と違えば停止する。

### 元データの形状の問題

Shapely 2.0.7 / GEOS 3.11.4による独立した検査で、帷子川の3,458地物のうち**81地物**の形状が不正と分かった（理由はすべて `Ring Self-intersection`。区分1が56、区分2が23、区分3が2）。うち**40地物**（区分1が32、区分2が8）が作業範囲にかかる。行政界の15地物はすべて有効だった。パイプラインの加工ではなく、元データにある問題である。

- **証拠**: [`data/audit/flood-topology-audit.json`](../data/audit/flood-topology-audit.json)（SHA-256 `5572695fcbc1f63e3b6b6389a318dce7f7c9f8d409fe450ebb9c9cd1d57c35b6`）。パイプラインは、このハッシュ、元ZIPのハッシュ、件数、IDの実在と重複、検査時の判定用ファイルのハッシュを確認し、違えば停止する。
- **データの扱い**: 修復も削除もしない。全地物を判定用に残して `topologyIssue` に理由を記録し、表示用からは不正な地物を除く。監査のハッシュは版の識別子 `dataRelease` にも含める。
- **判定の扱い**: 地点の周囲 `30m + uncertaintyM` の矩形が不正な地物の外接矩形に重なれば `data_unavailable` とし、深さを示さない。不正な輪郭は内外判定に使わない。
- **画面**: 件数と「色がなくても、浸水しないという意味ではない」ことを3言語で地図の上と出典欄に示す。40地物の外接矩形は灰色の点線枠で描く。

監査の再現（アプリの実行とビルドには不要。Shapely 2.0.7のwheelがあるPythonを使う）:

```sh
python3 -m venv ../gis-audit-venv
../gis-audit-venv/bin/pip install shapely==2.0.7
../gis-audit-venv/bin/python -I pipeline/audit_topology.py \
  --flood-zip ../gis-input/A31a-24_14_10_GEOJSON.zip \
  --check data/audit/flood-topology-audit.json
```

## 3. shape（判定の仕様）

`POST /api/hazards` に `{ lon, lat, uncertaintyM }` を送る。座標はURL、ログ、応答に含めない。応答は `no-store` とする。

洪水は次の順に判定する。

1. ファイル、ハッシュ、スキーマ、区分、形状のどれかが不正 → 全体を `data_unavailable`（HTTP 503）
2. 作業範囲の外 → `coverage_unknown`
3. 周囲 `30m + uncertaintyM` の矩形が、形状が不正な地物の外接矩形に重なる → その地点だけ `data_unavailable`（HTTP 200）。深さは示さない
4. いずれかの環（穴とMultiPolygonの各部を含む）から `30m + uncertaintyM` 以内 → `boundary_uncertain`。深さは示さない
5. 区域の内側 → `inside`。重なる区域はすべて別の事実として返す
6. 区域がない → `coverage_unknown`

6を「区域なし」としないのは、どこまで調査した結果なのかを示す根拠がデータにないためである。

- **距離**: Turfの測地線距離を使う。外接矩形は、遠い形状を除く目的だけに使う。
- **30m**: 試作の暫定値で、データの公表精度ではない。
- **測地系**: JGD2011の座標をWGS84とみなして地図に重ねている。差は補正も測定もしていない。
- **地図のタップ**: マウス4px、指12pxを位置の誤差として距離に換算する。100mを超えるときは送信せず、地図を拡大して選び直してもらう。
- **デモ座標**: パイプラインが実データの形から計算する。地名や施設は示さない。条件に合う地点がない種類は省く。「内側」の例を作るために基準を緩めることはしない。

## 4. checkpoint（作業の分け方）

- **先に済ませる作業**: 実データの生成。`test:data`、`build` 後の画面、`e2e` はこれに依存する。
- **並行できる作業**: `test` と `test:pipeline` は合成データだけで動くため、生成前でも実行できる。
- **共有する状態**: `dataRelease` 1つ。判定用と表示用は同じ版でなければ表示しない。
- **安全な最小の分け方**: データ、判定とAPI、画面の順。どの段階も、次がなくても誤った結果を出さない。
- **rollback**: 変更はこのブランチに限られる。戻すときは `main` に切り替える。変更した既存ファイルは `.gitignore`、README 2件、`docs/README.md` で、書き直す前のREADMEの内容は `docs/requirements-draft.*.md` に残している。データだけを戻すときは、`data/` と `public/data/` を同じcommitの組で戻す。組がそろわなければ判定は停止する。**手順は未実施。**

### 設計書からの変更

| 設計 | MVP | 理由 |
|---|---|---|
| 3災害 | 洪水の1河川だけ | 承認された範囲 |
| `/ja` などの経路 | `/` と画面内の切替え | 依頼の指定。再読込みすると日本語に戻る |
| `no_mapped_zone` | 返さない | 収録範囲の根拠がない |
| 境界幅 10m | 30m + 位置の誤差 | 測地系の差を測定していないため、広くした |
| 距離をEPSG:6677で計算 | 測地線距離 | 座標変換の依存を増やさない |
| GDALなど | Python標準ライブラリ | 座標変換も形状修復もしないため不要 |
| `data/render/` | `public/data/` | Next.jsがそのまま配信できる |
| 表示用を簡略化 | 簡略化しない | 範囲が狭い。判定と図の食い違いも減る |
| 503は共通のエラー形式 | `data_unavailable` を含む通常の応答形式 | 津波・土砂と公式リンクの案内を続けられる |
| `datasetId` は必須 | 未搭載と破損では `null` | 該当するデータがない |
| 応答の項目 | `boundaryMarginM` を追加 | 画面で判定幅を示すため |
| ライセンス未確認は `not_loaded` | 全体を `data_unavailable` | 未確認のデータは、ビルド時点で混ざらない前提 |
| ふりがな | 括弧書き | 固定文を1つの文字列で管理するため |
| 色と模様で区別 | 色と文字 | 地図上の模様は未対応。凡例と結果に深さを文字で示す |

## 5. 実行手順（親セッション）

Node.js 24以降とPython 3.9以降で、リポジトリのルートから実行する。

```sh
npm install                 # 依存の版はpackage.jsonで固定。lockfileはここで作る
npm run test:pipeline       # 合成データ
npm test                    # 合成データ
npm run data:build          # ../gis-input の2つのZIPから生成
npm run data:check          # 再生成して、同じバイト列になるか確認
npm run test:data           # 実データと別実装の照合
npm run typecheck
npm run build
npm run e2e                 # build済みの画面を、インストール済みのChromeで確認
npm run dev                 # http://127.0.0.1:3000
```

- ブラウザを指定する場合は `PW_EXECUTABLE_PATH` か `PW_CHANNEL`、ポートは `E2E_PORT` を使う。
- `dev` と `build` の前に、MapLibreのworkerが自動でコピーされる。`next` を直接起動すると、コピーされない。

## 6. 検証

> **更新（2027-01-01）**: 形状の問題に対応した版 `gis-60e76c616b31` は、親セッションの報告で、テスト118件と `typecheck`、`build` が成功した。結果は[検証記録](evidence/gis-mvp-verification.ja.md)にまとめる。以下は、その実行より前に書いた記録である。「知る」画面（7章）は118件に含まれない。

**形状の問題への対応前の版**は、親セッションの報告で、`test` 71件、`test:pipeline` 14件、`test:data` 3件、`e2e` 15件、`typecheck`、`build` がすべて成功している。**対応後の版は未実行**で、次の表の状態は対応前の記録である。データの再生成を含め、5章の手順をやり直して結果を記録する。

| 確認 | 証拠になるもの | 状態 |
|---|---|---|
| 合成データのパイプライン検査 | `test:pipeline` | 結果未受領 |
| 判定、形状、API、競合、文言 | `test` | 結果未受領 |
| 実データの生成 | `data/manifest/release.json` | 生成済み（`gis-8188b068ec1d`、判定用3,458・表示用918・行政界15地物） |
| 生成の再現性 | `data:check` | 結果未受領 |
| 想定規模の裏付け | manifestの `sourceMember` | 確認済み。ZIP内のフォルダ名が `20_想定最大規模` |
| 別実装との照合（1,000点） | `test:data` | 結果未受領 |
| 型検査とビルド | `typecheck`、`build` | `.next/BUILD_ID` があり、ビルドは一度完了したとみられる。出力は未受領 |
| 画面、3言語、キーボード、WebGLなし、外部通信なし | `e2e` | `test-results/.last-run.json` は `passed`。対象のテストと、どの版のコードかは未確認 |
| 公式地図との30点の照合（設計9.2） | 人による確認記録 | 未実行・手順なし |
| 英語とやさしい日本語の確認 | 読める人による確認記録 | 未実行 |
| 実機、読上げ、200%拡大 | 人による確認記録 | 未実行 |
| 応答時間 | 計測記録 | 未計測 |

### Prism（固定版 `c4ead217e4b2ac769ddc3f8f394d337a8dd078af`）

利用ガイドとfeature playbookの項目に沿って整理した。**今回、CLIは実行していない。** 以下は申告の案である。

| 項目 | 状態 | 根拠または不足 |
|---|---|---|
| trace | pass | 本書2章 |
| shape | pass | 本書3章、`src/domain/schema.ts` |
| checkpoint | pass | 本書4章、所有者の承認 |
| build | unknown | コードは作成済み。差分の確認と実行がまだ |
| verify | unknown | 6章のテストと画面確認の結果がまだ |
| commits | unknown | 未commit |
| challenge | unknown | 下の自己反証だけ。独立した反証がまだ |
| pr | unknown | 承認の範囲外 |

```sh
printf '%s\n' '{"playbook":"feature","language":"ja","checks":{"trace":"pass","shape":"pass","checkpoint":"pass"}}' | node ../prism/bin/pstack-playbook
```

### challenge（実装者による自己反証）

- **別実装も同じ実装者が書いた。** 仕様の誤解は両方に入り得る。公式地図との照合で補う必要がある。
- **元データに不正な形状がある。** 外接矩形で広めに除くため、有効な区域が示す場所も `data_unavailable` になる。一方、外接矩形の外まで正しい形が広がっていた可能性は、このデータだけでは否定できない。有効と判定された地物も、形が規則に合うというだけで、内容の正しさは確認していない。
- **形状の問題の次の作業**: 提供元に不備を報告して訂正版の有無を確かめる。訂正版が出たら、監査からやり直して固定値を更新する。公式地図との照合では、灰色の枠の周辺を優先する。自前の修復は、根拠を示せない限り行わない。
- **深さを示せる場所は少ない。** 深さの境目も境界として扱うため、細かい区域では多くが `boundary_uncertain` になる。対応前に唯一あった「内側」のデモ座標（区分2）は、不正な地物の外接矩形にかかるため `data_unavailable` になる。実データに「内側」の例が残るとは限らず、`inside` の表示は合成データのテストで確かめる。割合は `test:data` が出す件数で確認する。
- **MapLibre GL JS 6.23.1は、導入されたファイルを読んで確認しただけである。** workerは別ファイルで、ほかのモジュールを読み込まない。`scripts/sync-maplibre-worker.mjs` が `public/vendor/` へコピーし、同じオリジンから読み込む。実際に描画できるかは `e2e` で確認する。
- **CSPは `script-src 'unsafe-inline'` を許す。** Next.jsのインラインスクリプトのためで、公開前にnonce方式を検討する。
- **依存監査とレート制限はない。** ローカル利用が前提で、公開には別途必要になる。

## 7. 「知る」画面

設計書3.1の画面A。所有者の2027-01-01 13:47 JSTの指示を受けて追加した。**コードを書いただけで、実行も画面の確認もしていない。**

- **goal**: 洪水・津波・土砂災害の起こり方の違いを、模式図と3段階の説明で、3言語で読める。
- **boundary**: 固定の絵と文だけを使う。災害データ、地点、通信、AIは使わない。深さ、予測、避難の指示、安全の判定は示さない。GISの判定とデータは変更しない。

**trace**

```text
GuideApp の表示切替え（初期値は「調べる」）
  ├ 調べる: 既存の地図・結果・地点選択。切り替えても破棄せず、隠すだけ
  └ 知る: LearnView → LearnScene（自作のSVG） + messages.ts の固定文 + links.ts の公式リンク
```

**shape**

- 地図を破棄しないため、選んだ地点、結果、地図の位置は切り替えても残る。結果は `GuideApp` の1か所だけで持つ。
- 絵の座標は描画用の単位で、地理座標でも水深でもない。図の上に「模式図・実際の地図ではない」、下に架空の街であることを常に示す。
- 動きは5秒以内に止まる。OSで「視差効果を減らす」を設定している場合は動かない。
- 横浜市のポータルへのリンクは、どちらの画面でも上部に表示する。

| 災害 | 参考にする公式ページ |
|---|---|
| 洪水 | <https://www.pref.kanagawa.jp/docs/f4i/cnt/f3747/p1039490.html> |
| 津波 | <https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html> |
| 土砂災害 | <https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000078.html> |

説明文は、依頼文にある要点から書いた。実装時には公式ページを開いていないため、**説明文とリンク先の内容が合っているかを人が確認する必要がある。**

**checkpoint**: 画面だけの独立した変更で、GISのデータ、API、依存パッケージには触れない。戻すときは、`LearnView.tsx`、`LearnScene.tsx`、`learn.spec.ts` を削除し、`GuideApp.tsx`、`messages.ts`、`links.ts`、`globals.css`、`mobile.spec.ts` の追加分を取り消す。

**verify（未実施）**: `typecheck`、`test`、`build`、`e2e`。追加したテストは `tests/e2e/learn.spec.ts` の2件と `tests/e2e/mobile.spec.ts` の1件。絵の見え方は自動テストでは分からないため、3つの絵を幅1280pxと360pxで目視する。`build` 以降と独立したレビューの状態は `unknown` とする。
