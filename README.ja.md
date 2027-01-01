# 横浜防災ガイド（Yokohama Disaster Guide）

[English](README.md)

横浜の災害リスクを、ふだんのうちに日本語・やさしい日本語・英語で学べるWebアプリです。川の洪水の想定を地図で調べたり、洪水・津波・土砂災害が起こるしくみを模型の絵で見たりできます。

**Build the Future with the Gemini API**（Google DeepMind × Cerebral Valley）への出品作です。提出締切は **2027-01-11 16:59 JST** です。

> [!IMPORTANT]
> **自分のパソコンの中だけで動く試作版です。** 公開URLはなく、アプリからGeminiを呼び出す機能もまだありません。警報や避難情報の代わりにはなりません。緊急時は[横浜市の防災情報ポータル](https://bousai.city.yokohama.lg.jp/)を確認してください。

## 画面

### 調べる：洪水の想定を地図で確かめる

![日本語の「調べる」画面。行政界の上に帷子川の浸水の深さが色分けされ、確かめられない範囲は灰色の点線の枠、右側に選んだ地点の結果が表示されている](docs/images/map-ja.png)

地図は帷子川の想定最大規模の洪水（2024年度版）のみが対象です。この実画面では選択地点のデータを確認できないことを示しています。表示がない場所も安全とは限りません。公式防災マップは[西区](https://sogo-bousai.city.yokohama.lg.jp/map/region/nishiku/)・[中区](https://sogo-bousai.city.yokohama.lg.jp/map/region/nakaku/)、現在の警報・避難所開設情報は[横浜市防災情報ポータル](https://bousai.city.yokohama.lg.jp/)を確認してください。

### 知る：災害のしくみを見る

![日本語の「知る」画面。番号の付いた架空の街の断面模型に「模式図・実際の地図ではない」と表示され、3段階の説明が並んでいる](docs/images/learning-ja.png)

洪水・津波・土砂災害から選ぶと、3段階の説明と公式ページへのリンクが表示されます。描かれているのは架空の街で、実際の場所、水の深さ、被害の範囲は表していません。

## いまできること

| 機能 | 状態 |
|---|---|
| 帷子川の洪水の地図（想定最大規模）と地点の判定 | 実装済み |
| 洪水・津波・土砂災害のしくみの絵と説明 | 実装済み |
| 日本語・やさしい日本語・英語 | 固定文で実装済み。各言語を読む人による確認はまだ |
| 津波・土砂災害の地図 | 未搭載。しくみの説明だけ |
| ほかの川、内水氾濫、高潮、地震 | 未搭載 |
| 避難場所と経路、現在の警報や開設状況 | 未搭載 |
| Geminiによる説明と、日本語の掲示物の読取り | 予定。承認済みのゲートウェイを経由 |
| 公開URL | 予定 |

Geminiについて確認できているのは、ゲートウェイの試用画面で合成の文を1回送り、`PONG` が返ったことだけです。予定している機能が動くことの確認ではありません。

## 手元で動かす

Node.js 24以降が必要です。加工済みの地図データは、このリポジトリに入っています。

```sh
npm ci
npm run dev
```

<http://127.0.0.1:3000> を開きます。

### 地図データを作り直す（必要な場合だけ）

Python 3.9以降が必要です。次の2ファイルを、リポジトリのフォルダと同じ階層の `../gis-input` に、ZIPのまま置きます。SHA-256が違うと処理は止まります。

| ファイル | SHA-256 |
|---|---|
| [A31a-24_14_10_GEOJSON.zip](https://nlftp.mlit.go.jp/ksj/gml/data/A31a/A31a-24/A31a-24_14_10_GEOJSON.zip) | `bc693b1d4c738bf4452e8b68847ae1818dc29594588a62f4db78b5fd53f7bc9a` |
| [N03-20260101_14_GML.zip](https://nlftp.mlit.go.jp/ksj/gml/data/N03/N03-2026/N03-20260101_14_GML.zip) | `27ab5aa2982fc6fe81e9c0b08ca75d18177e8228527b2e602ce803e681e7e561` |

```sh
npm run data:build
npm run data:check
```

### 検査を実行する

```sh
npm run typecheck
npm test
npm run test:pipeline
npm run test:data
npm run build
npm run e2e    # パソコンに入っているChromeを使う
```

## しくみ

```mermaid
flowchart LR
  subgraph now["実装済み（ローカルだけ）"]
    A["公式のGISファイル<br>SHA-256で固定"] --> B["Pythonで加工"]
    B --> C["判定用データ"]
    B --> D["表示用データ"]
    C --> E["判定API"]
    E --> F["「調べる」画面"]
    D --> F
    G["自作の絵と固定文"] --> H["「知る」画面"]
  end
  subgraph later["予定（未接続）"]
    I["承認済みのゲートウェイ"] -.-> J["Gemini"]
  end
  E -.-> I
```

判定には元データの形をそのまま使い、AIは使いません。「知る」画面は災害データを使わず、位置も送りません。

## 洪水データの限界

- **元データの一部は形が不正です。** 検査では、洪水の区域3,458件のうち81件が不正でした。そのうち地図の範囲にかかる40件は、色を付けずに灰色の枠で示しています。範囲内の残り878件は色付きで表示しています。
- **多くの地点では深さが出ません。** 区域の境目や灰色の枠の近くでは、深さを示さないためです。実データの998地点を比べたとき、深さが出た地点は0件でした。そのため、実データによる「区域の内側」の例はありません。例を作るために基準を緩めることもしていません。
- **色がなくても、浸水しないという意味ではありません。** このデータに情報がないことを示します。
- **公式の地図との照合はまだです。** 上の比較に使ったのは同じ作者による別の実装なので、独立した証明にはなりません。

テスト結果は[検証記録](docs/evidence/gis-mvp-verification.ja.md)、判定の規則とデータの扱いは[GISの実装記録](docs/gis-mvp.ja.md)にあります。

## データとライセンス

地図は、国土交通省の次のデータを加工して作成しています。どちらも [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) です。

- [国土数値情報 洪水浸水想定区域データ（A31a、2024年度）](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31a-2024.html)
- [国土数値情報 行政区域データ（N03、2026-01-01）](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html)

「知る」画面からは、[神奈川県](https://www.pref.kanagawa.jp/docs/f4i/cnt/f3747/p1039490.html)、[気象庁](https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html)、[国土交通省 関東地方整備局](https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000078.html)のページへリンクしています。説明文はこのアプリが短くまとめたもので、絵はこのプロジェクトのために作りました。

これらの機関が、このアプリを作成、確認、推奨しているわけではありません。

## クレジット

- **所有者:** Mori
- **実装:** Claude Code（Claude Opus 5.6、effort high）
- **レビューと検証:** Codex
- **開発の進め方:** Prism（`moruku36/pstack-prism`）。アプリには含まれません
- **地図の表示:** MapLibre GL JS
- **実行時のAI（予定）:** Gemini（ロリポップ！AI Gateway経由）。開発には参加していません

この記載は、各社や各プロジェクトによる推奨を意味しません。

## ほかの文書

- [文書の一覧](docs/README.md)
- [全体設計](docs/architecture.ja.md)
- 最初の要件ドラフト: [日本語](docs/requirements-draft.ja.md) / [英語](docs/requirements-draft.en.md)。当初の計画の記録で、現在の機能を示すものではありません
