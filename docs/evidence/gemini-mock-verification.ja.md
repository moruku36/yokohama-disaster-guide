# Gemini機能 モック検証（2027-01-01 JST）

本記録はCodexの実行結果。実装はClaude Code Opus 5.6 High。Geminiの実呼出し／画像認識／料金・認証・保持・提供モデル・大会の適格性を検証したものではない。モックは固定合成データだけを返し、画面に常時MOCKとsource: mock / servedModel: nullを明示する。

## 実行した確認

| 検査 | 結果 |
|---|---:|
| Node単体（既存回帰、新モック契約・JSON拒否） | 155/155 |
| 実GISデータ回帰 | 5/5 |
| Playwright Chrome（地図・学習・読取・説明、3言語） | 35/35 |
| 変更のないGIS Pythonパイプライン（直前版） | 20/20 |
| TypeScriptとNext.jsローカルproduction build | 合格 |

累計215件の異なる検査。パイプラインは今回の変更対象外のため前段の確認を引き継いだ。実データ版 gis-60e76c616b31 のmanifest SHA-256=b164de12f6ca4cc01d85bde109aec6ee6e0778a687c9027aa39ed19677651e0d 一致、1,000固定点のうち998件内部別実装一致（2境界近傍除外、実測正当性の確認ではない）。追加アプリ依存なし。

- 合成掲示物7種×3言語、部分・完全判読不能、合成命令文、原文・固定訳・根拠引用の表示、遅延した応答・無効JSON拒否、不正なfixture ID・座標に対する入力制御、地図の説明を元データから再計算、提供側に座標を渡さない、表示した根拠IDが存在することを確認した。モックの固定fixture照合は実写真のOCR精度・意味的翻訳の正しさとは別の検査。
- 既存地図・学習画面の動作、言語切替、地図選択保持、画面320px/360pxでのモック表示、ブラウザ外部リクエストとpageerror無しをテスト。画面キャプチャ6枚は実際のローカルproduction UI、日英READMEに配置。部分判読不能の360px画面も目視。試作であり実機やWCAG認定ではない。
- `src/ai`、`src/server`、`app/api`の対象実装に外部fetchや実キー取得なし。ローカルサーバーは検証後停止。実画像入力は未提供、合成掲示のIDと言語のみのPOST。外部API、追加課金、公開、実際の安全判断無し。

## Prism
固定版 c4ead217e4b2ac769ddc3f8f394d337a8dd078af のfeature [開始時](prism-gemini-mock-before.json)・[ローカル検証後](prism-gemini-mock-after.json) を記録。trace/shape/checkpoint/build/verifyはモックの範囲のみ。challenge/commits/prは未完（実モデルでの反証、PR・公開承認は別）。出力は自己申告整理であり、実測テストや承認の代替ではない。
