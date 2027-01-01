# 全体設計レビュー・Prism証拠（2027-01-01 JST）

## 現状
設計原案は Claude Code / `claude-opus-5-6` / High で作成（Claude Code Proの既存認証、モデル使用記録が選択IDと一致）。原案は変更せず保存。本ファイルはCodexによる資料・工程・安全性のレビュー。実装、公開、課金設定、提出は未実施。

## pstack Prism実行結果
固定版 `c4ead217e4b2ac769ddc3f8f394d337a8dd078af` を取得し、設計入力空でworkflowを実行した（goal/boundary/rollbackすべてunknown、次goal）。Claude原案内の「Prismの実行はしていない」はClaude自身の設計セッションを指す。プロジェクトとしてはCodexが実行済み。続く記録でgoal（測定可能な目標の定義）とboundary（対象・除外範囲の定義）を文書で確認した。実際の受入試験やロールバックは未実施。ユーザーによる設計承認も未確認なので、機能実装とプレPR検証は開始しない。添付のJSONは自己申告の工程記録であり、実測根拠や承認の代用ではない。

## 先に解消するリスク
- 大会公式ページでランタイムのGemini API検証必須と新規作業制約を確認済み。ロリポップ経由が審査上適合するかは明文未確認。既存作品のコード・タイルを再利用せず、期間内に新規制作する。主催者への問い合わせや代替経路は本人の承認後。
- 公式ゲートウェイの既存プレイグラウンドで `google/gemini-4-hydrogen` の固定指定、合成テキスト1回で PONG を確認。画像処理、JSON schema、アプリのAPI接続、提供モデルヘッダー、実費は未検証。自動モデル選択/無断フォールバックは禁止。ゲートウェイ側のフォールバック無効化と上限は後日認可を得て確認する。APIキーは未取得・未設定。
- 根拠ID・数値・禁止語の一致だけでは自由文の意味的な正しさは保証できない。事実カードは公式GISから決定的に表示し、AIに新規リスクや避難行動を判断させない。実装前に、自由文の安全な範囲、固定文テンプレートや型付きの説明コードへの縮退、誤訳を不合格とする基準を再確認。
- 公開モデルページでHydrogenにおけるVertexの掲載単価は入力$1.50/百万トークン、出力$7.50/百万トークン（観測日2027-01-01）。実際の課金・為替・税・プロバイダー経路・画像トークンは別途確認。Vertexの掲載ではデータ保持が最大90日となっている。実送信ルート/保持条件確認前は合成掲示物だけを使用し、利用者写真の公開受付はしない。プロジェクト専用の予算制限/制限キーに関しては本人承認後。追加チャージなし。
- MLIT一覧では洪水CC BY 4.0、津波と土砂は一部制限あり、避難施設は非商用と表示。個別データ版と提供者条件は利用前に確認。公式の更新日時と地図出典を明示し、配布不可なら公式リンクに限定。
- 所有者の公開/提出承認までは非公開の設計だけ。READMEではClaude CodeとCodexの実際の開発・レビュー貢献、Geminiのランタイム用途を区別し、未実装の機能を実行済みと記載しない。

## 一次情報
- [Hackathon participant guide](https://cerebralvalley.ai/e/gemini-new-year-hackathon/details)
- [国土数値情報](https://nlftp.mlit.go.jp/ksj/) / [ハザードマップポータル](https://disaportal.gsi.go.jp/)
- [MapLibre GeoJSON source](https://maplibre.org/maplibre-gl-js/docs/API/classes/GeoJSONSource/)
- [ロリポップのモデル](https://ai-gateway.lolipop.jp/models/google/gemini-4-hydrogen) / [Vertex provider](https://ai-gateway.lolipop.jp/providers/vertex)
- [画像入力](https://ai-gateway.lolipop.jp/docs/guides/multimodal/image-inputs) / [構造化出力](https://ai-gateway.lolipop.jp/docs/guides/features/structured-outputs) / [モデルフォールバック](https://ai-gateway.lolipop.jp/docs/guides/routing/model-fallbacks)
