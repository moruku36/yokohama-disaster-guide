# 追加災害・6言語UIのローカル検証（2027-01-01）

- 対象: `feat/public-friendly-multi-hazard`、GISリリース `extra-42a1a8149bde`。公開反映前。同じSmall Yokohamaの画像を使用。
- `git diff --check`、`npm run typecheck`、`npm run build` 成功。
- `npm test`: 220/220、`npm run test:data`: 9/9、`npm run e2e`: 81/81（デスクトップ68、モバイル13）。計310/310。その前に追加災害のPython生成テスト17/17も成功。
- 実データ照合: 高潮の元グリッド571,484件の面積を区分別に照合し、600件の層化抽出中心点一致。津波6,340件、土砂災害1,573件は切り出し済み元形状・区分と一致。津波の不正形状170件は灰色の枠として保持。地図そのものの現地精度の証明ではない。
- 6言語で幅320px・360pxの表示と操作、取得中の切替え、異常なデータの拒否、洪水結果の取り違え防止、外部通信のないことをブラウザテストで確認した。
- 実画面を1280×900、360×740、320×740で撮影。高潮・津波・土砂災害の表示、深さ／区域の凡例を目視。極小画面では注意文の改行が増え、凡例にはスクロールが必要。利用者による使いやすさ・翻訳の正確性は未確認。
- [高潮](../images/current/storm-surge-ja.png) / [津波](../images/current/tsunami-ja.png) / [土砂災害](../images/current/landslide-ja.png) / [スマホ](../images/current/mobile-ja-storm-surge.png)。
- 地点判定は従来どおり帷子川の洪水だけ。高潮・津波・土砂災害は概略表示。国土数値情報A51の神奈川県2025年度ファイルには横浜市が含まれないため、内水氾濫は追加していない。[横浜市の公式内水ハザードマップ](https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/kasen-gesuido/gesuido/bousai/naisuihm.html)参照。
- 実Gemini呼び出し、現地照合、公式な防災判断、大会適格性、公開環境の動作は未確認。

## 公開環境の確認（2027-01-02 JST）

- [PR #7](https://github.com/moruku36/yokohama-disaster-guide/pull/7) を通常マージ。公開コミット `6f3884077f1bbd2020eb3c3fcaf4ea9fb7bf516f` のツリーは検証済みブランチと一致。Vercel Hobbyの既存プロジェクトでREADY、[公開URL](https://yokohama-disaster-guide.vercel.app/) が当該デプロイを指すことを確認。
- 未ログインのブラウザで4災害×6言語×3画面幅（1280/360/320 px）の72通りを操作。画像24枚、選択した災害レイヤーと凡例、公式リンク、注意書き、横スクロールなし。ページエラーと外部ホストへのリクエスト0。
- 追加3災害の公開GeoJSONのSHA-256は検証済みローカルファイルと一致。洪水APIはHTTP 200、no-store、期待リリース `gis-60e76c616b31`、対象外の地点はcoverage_unknown。Vercel error/fatalログは確認時点で該当なし。
- 洪水・津波の斜線の意味は下部凡例にあり、狭い画面ではスクロールが必要。初期画面に想定図（警報ではない）・無着色は安全の保証ではない旨を表示。追加の簡潔な斜線キーは今後のUI改善候補。
- 現地精度、ネイティブ翻訳レビュー、大会適格性、実Geminiは未確認。
