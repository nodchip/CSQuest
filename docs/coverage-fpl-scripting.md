# FPL-Scripting：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.133–134。[既存の調査](fpl-scripting.md)と依頼の実装・テストを照合した。状態は[追跡方法](coverage-status.md)に従う。トピック 3a は 3 の一部として扱い、重複して数えない。いずれも CS Core。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | エラー・例外処理 | 検証済み | 入力が見つからない例外と壊れた行の例外を種類別に扱い、原因と終了状態を区別する。 |
| 2 | CS Core | パイプ | 検証済み | 三段の Bash パイプで入出力をつなぎ、標準エラーの統合と全体の終了状態を比べる。 |
| 3 | CS Core | システムコマンドと OS との接点 | 検証済み | 外部の sort・wc と OS のストリームをシェルから組み、終了状態を読む。 |
| 4 | CS Core | 環境変数 | 検証済み | 親の export と子の起動時の受取り、コマンド単位の変更、空と未設定を比較する。 |
| 5 | CS Core | ファイルの抽象と演算 | 検証済み | 名前でファイルを開き、入力、追記、切詰めて置換し、開く段階の失敗や診断を比較する。 |
| 6 | CS Core | 配列・リストなどのデータ構造 | 検証済み | 添字のある列に重複を保持し、色をキーにした連想配列の件数を作る。 |
| 7 | CS Core | 正規表現 | 検証済み | 行全体の形、選択、文字範囲、繰り返し、部分の取り出しを三種類の誤入力で確認。 |
| 8 | CS Core | プログラムとプロセス | 検証済み | 同じ bash を二度起動し、別のプロセス ID とそれぞれの実行・終了状態を区別する。 |
| 9 | CS Core | ワークフロー | 検証済み | 入力を読み、整えて結果を記録する処理を連結し、３種類の入力に対する処理と失敗を区別する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | システムの仕事を自動化するスクリプトを作成・実行 | ゲーム内の代替評価を検証済み | 入力検査と結果の切替を共通にし、合計と一覧を作り、成功・例外・空の入力で検証する。 |
| 2 | CS Core | スクリプトを用いて様々なテキスト処理を解く | ゲーム内の代替評価を検証済み | 選別・部分の取得と、一覧の並べ替え・キーでの集計を固定操作で構成して結果を比べる。 |

`tests/scroll-pipeline.test.js`、`tests/pipe-status.test.js`、`tests/redirection.test.js`、`tests/environment.test.js`、`tests/rune-pattern.test.js` は各固定模型の一部を検査する。特に151の読込み失敗時に後続を動かさない模型は、実シェルのパイプ全般と同一ではない。前提と参考資料は[既存の調査](fpl-scripting.md)を参照。

依頼 `guide-platform-workbench` の操作、検証、評価の範囲は[案内の道具を試作する](guide-platform-workbench-audit.md)を参照。

依頼 `workshop-pipe-status` の操作、検証、評価の範囲は[巻物の行を次の道具へ渡して数える](workshop-pipe-status-audit.md)を参照。

依頼 `workshop-courier-environment` の操作、検証、評価の範囲は[届け先ごとに違う設定を一回だけ渡す](workshop-courier-environment-audit.md)を参照。

依頼 `workshop-archive-streams` の操作、検証、評価の範囲は[もとの帳面を残して一行を書き足す](workshop-archive-streams-audit.md)を参照。

依頼 `workshop-patterned-notices` の操作、検証、評価の範囲は[荷札の書き方をそろえ、色ごとに数える](workshop-patterned-notices-audit.md)を参照。

依頼 `workshop-checked-scripts` の操作、検証、評価の範囲は[二つの仕事を自動にし、失敗しても帳面を守る](workshop-checked-scripts-audit.md)を参照。
