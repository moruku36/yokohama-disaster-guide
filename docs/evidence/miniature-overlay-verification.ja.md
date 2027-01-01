# Small Yokohamaベース洪水オーバーレイ：ローカル検証

検証: 2027-01-01 19:18 JST。基準 main `87c8ba2300436c6ef1fc39ab0794cbc07efafdb4`、作業ブランチ `feat/miniature-flood-map`（未コミット・未push）。Claude Code Opus 5.6 Highで実装、Codexがローカル検証を実行。Prismの状態は[実行結果](prism-miniature-overlay-after.json)参照。検証は合否の証拠であり、大会適格性や公開許可ではない。

| 項目 | 実行結果 |
| --- | --- |
| TypeScript / Next route types | 成功 |
| Node unit | 184 / 184 |
| GIS release data | 5 / 5 |
| Production build | 成功 |
| Playwright Chromium Desktop / Mobile | 55 / 55 |
| 合計 | 244 / 244（テスト件数。型・ビルドは別） |
| ネットワーク | Playwrightの外部リクエスト検査を通過。Gemini実APIなし |
| 既存の公式GIS、server、AI mock、依存 | 対象ファイル差分なし |
| 既存タイル | 24 JPG含む固定版ファイルのSHA-256照合成功 |

ミニチュア描画は実際の flood-render.geojson を利用し、681地物（676全頂点内、描画9,999頂点のうち9,949頂点が範囲内）の照合と8基準点の既存カメラ投影の再現、区分とリング・頂点の保持、画像と同じ座標系、灰色不明範囲保持、画像・データ失敗時の非表示、切替による状態保持を検証。8基準点は配布元の期待計算値との比較で、イラストと実世界の独立した精度検証ではない。元データの限定範囲は帷子川の洪水想定のみ。

## 実際の画面

- [日本語1280×900](../images/map-ja.png)
- [英語1280×900](../images/map-en.png)
- [日本語360×740](../images/map-mobile-ja.png)
- [やさしい日本語320×740](../images/map-mobile-easy.png)

全4画面のミニチュア描画はready、横スクロール0、ページエラー/リクエスト失敗0。実機ではなくChrome画面幅のエミュレーション。灰色斜線は未知範囲を覆うため、安全性を犠牲にして薄めてはいない。所有者または初見ユーザーによる視認性評価はこれから。

## 新規と既存の区別

Small Yokohama既存OSS素材（MIT、© 2026 moruku36、GSI/OSM出典併記）、release full-yokohama-v1、assetVersion ce3bed0d3d2dfe9d、参照source commit 6e9a9a65b315308448135c542dc5e978ba5ceb38。大会期間中新規実装は洪水図形投影・レイヤー制御・照合・防災UI/多言語モック。大会適格性、公開配布条件、実Gemini接続、現地に対する独立位置精度は未確認。CI未実行。
