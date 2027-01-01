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
