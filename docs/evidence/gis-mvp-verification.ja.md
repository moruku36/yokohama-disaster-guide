# GIS地図MVP 検証記録（2027-01-01 JST）

これはCodexによるローカル実行・独立検査の記録。実装と修正はClaude Code Opus 5.6 High。GitHubへの反映、公開、Geminiの追加呼出し、公式の防災判定は行っていない。設計や自己申告だけを合格根拠としない。

## 対象

- 国土交通省 A31a 2024年度・神奈川県・帷子川・想定最大規模、原典3,458区画。国土数値情報 N03 2026-01-01 行政界は表示専用。各CC BY 4.0、[A31a](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31a-2024.html)、[N03](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html)から取得。確定版 `gis-60e76c616b31`。
- 原典の座標列・浸水ランクとlookupが3,458/3,458一致。投影近似・現地照合は未検証。行政界は15ポリゴン。
- 独立 Shapely 2.0.7 / GEOS 3.11.4 により原典81件のRing Self-intersectionを検出（ランク1:56、2:23、3:2）。行政界15/15は有効。原典の形状は変更せず81件をマーク、対象範囲の40件をランク表示から除外、残る878件（555/241/76/6）を描画。隔離形状の外接矩形と問い合わせ点の30m＋位置誤差の近傍が重なる場合、浸水深を返さず data_unavailable とする。安全という意味ではない。
- 独立監査 [JSON](../../data/audit/flood-topology-audit.json) は原典ハッシュ・旧lookupハッシュ・81件の原因とIDを固定し、監査再実行で完全一致。生成後の3ファイルのmanifestハッシュもすべて一致。

| ファイル | SHA-256 |
|---|---|
| manifest | `b164de12f6ca4cc01d85bde109aec6ee6e0778a687c9027aa39ed19677651e0d` |
| lookup | `b691e8c1cf675474df9936904f36f165d71b6521772bbd0d3eae796d789dcdaa` |
| flood render | `1c4cacf0027e69a0d9cd65475b385a7deb92a39d186477afc2d30dc2487d43c4` |
| admin render | `28068b594d1e22d72e3a46edda173499aeff78d0f5ce797c9f107bd144f922e4` |
| topology audit | `5572695fcbc1f63e3b6b6389a318dce7f7c9f8d409fe450ebb9c9cd1d57c35b6` |

## 実行結果（隔離対応後の地図MVP）

| 確認 | 結果 |
|---|---:|
| Node単体 | 77/77 |
| Pythonパイプライン | 20/20（通常環境19件＋GEOS専用1件を隔離環境で実行） |
| 実データ | 5/5 |
| Playwright Chrome | 16/16（デスクトップ、モバイル360px、画面操作、言語切替、境界・隔離・範囲外、エラーと再試行。外部リクエスト・pageerrorなし） |
| 型検査、ローカルproduction build、data:check | 成功 |

合計118検査。1,000擬似乱数点の内部別判定との比較は998件一致、境界閾値付近2件除外（内側0、境界1、収録不明858、隔離139）。別判定も同じ実装者のため、現地の正しさや公式地図との一致を保証する独立した正解ラベルではない。隔離後の実データで浸水深を確実に示すデモ地点は見つからず、閾値を緩和しない。ブラウザ実機・スクリーンリーダー・公式地図30点照合・性能・公開環境の検証は未完了。

## 次候補の探索（未採用）

[国土数値情報 A31b 2025年度・5339メッシュ・洪水予報河川・水位周知河川、想定最大規模](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31b-2025.html) の公開版を別途ストリーミング検査。原典419,439地物、作業範囲＋余裕2,426件のうち108件がRing Self-intersection。表示範囲2,226件のうち99件不正。35m余裕を持たせた隔離＋境界の独立GIS検査で内側例なし。2024年度帷子川版より範囲が広く同じ河川単位ではないので精度比較はできない。代替として採用せず、公開・配布・切替なし。

## Prism

固定版 `c4ead217e4b2ac769ddc3f8f394d337a8dd078af`。作業開始時 [feature](prism-gis-feature-before.json) と [workflow](prism-gis-workflow-before.json)、MVP終了時 [feature](prism-gis-feature-mvp.json)。trace/shape/checkpoint/build/verifyはローカルMVP範囲に限る。commits/pr/challengeは未完（実装PR・公開は未承認、地理的正解の独立検証等未完）。Prism出力は自己申告整理であり承認や自動検査ではない。

その他の今後の候補: [重ねるハザードマップのオープンデータ](https://disaportal.gsi.go.jp/hazardmap/copyright/opendata.html) は想定最大規模ラスタタイル（ズーム2～17）を公開。国・都道府県の統合データであり帷子川単独とは異なる。[利用規約](https://disaportal.gsi.go.jp/hazardmap/copyright/copyright.html) と [出典・掲載範囲](https://disaportal.gsi.go.jp/hazardmap/copyright/copyright_data.html) に従い、透明画素・不明色・取得不能・境界の扱い、固定バージョンの記録、公式凡例との厳密な対応、周辺30m以上の安定性、実際の区の公式ハザードマップとの比較を満たす場合だけ別方式として検討する。現時点では資料確認のみ、ラスタタイル取得・判定の実測・採用なし。

## 日英README・学習UIの追加検証（同日13:58 JST、GISコード・データ変更なし）

- 3災害×3言語の固定文と独自の模式図、モード切替、地図結果の復帰、通信なしを確認。Node単体77/77の回帰、Chrome E2E 19/19（新規3件を含む）、型検査とproduction build成功。直前GIS版と同一のパイプライン20件・実データ5件を合わせて現時点の121検査（GIS処理は変更なし、直前結果を引継ぎ）。実際の端末ではなくブラウザ検証。
- 1280px/360pxで洪水・津波・土砂災害の6画面を目視し、すべての番号・文・模式図表示が見えることを確認。320 CSS pxで学習画面の日本語・やさしい日本語・英語の横はみ出しなし（WCAG適合認定ではない）。日英の地図・学習画面計4枚は実際のローカルproduction UIから撮影し、地図では「データを確認できません」を表示。実際の浸水深・安全地点の架空の陽性結果を作らない。
- 学習文の出典は神奈川県の洪水想定、気象庁津波の発生・伝播、国交省関東地方整備局の土砂災害説明。いずれも実在する資料に対応する平時の概説で、現地の予報ではない。独立した各言語読者によるレビューは未実施。
