# FPL-Event-Driven：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.134–135。[既存の調査](fpl-event-driven.md)と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。トピック５は a〜c を記録し、親子を重複して数えない。固定模型は実言語やフレームワークの実装能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 手続き型と反応型の比較 | 検証済み | 決まった時刻に現在値を読む処理と、発生を受けて動く処理で短い信号を比較する。 |
| 2 | CS Core | 発生源・信号・リスナー・ディスパッチ・イベント・アダプタ・処理 | 検証済み | 外と予約の信号をそろえ、イベントの作成、送信、受取りと更新を実行する。 |
| 3 | CS Core | 無状態と状態遷移のモデル | 検証済み | 操作から指示への決定と、前の水位で異なる状態遷移を比較する。 |
| 4 | CS Core | GUI・モバイル端末・ロボット・サーバ等の利用 | 検証済み | 画面と携帯地図の操作、ロボットのセンサー、サーバーの要求の発生源と反応を結ぶ。 |
| 5a | KA Core | フレームワークでの処理・リスナー定義 | 検証済み | 到着と出発の通知に対応する処理を登録し、通知の順序を変えて呼び出しと結果を比較する。[検証記録](harbor-board-tools-audit.md) |
| 5b | KA Core | 送信元とイベント引数のパラメータ化 | 検証済み | 形式の異なる二つの発生源から、元の発生源、板、加える数を detail に渡す。 |
| 5c | KA Core | 外部・プログラム生成のイベント | 検証済み | 外の鐘と予約処理から作る通知を二つの順で配り、値の更新と順序を確認する。 |
| 6 | KA Core | モデル・ビュー・コントローラーの分離 | 検証済み | 入力を解釈する係、状態を管理する一つの模型、状態を表示する二つのビューで役割を分ける。 |
| 7 | KA Core | イベント駆動プログラムの状態遷移 | 検証済み | イベントの順序を比べ、満水のときだけ閉じることと閉鎖後の放水拒否を確かめる。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | イベント処理を実装 | ゲーム内の代替評価を検証済み | 通知と掲示欄の組を選び、未登録と誤登録の結果を見て直す。自由なコード記述は直接評価しない。[検証記録](harbor-board-tools-audit.md) |
| 2 | CS Core | 外部イベントに反応する分野での自然さを検討 | ゲーム内の代替評価を検証済み | 時刻の測定、短い変化、過去の記録の要件に応じて見回り・通知・記録を選ぶ。 |
| 3 | KA Core | 反応型フレームワークを定義・利用 | ゲーム内の代替評価を検証済み | 発生源と購読、選別・集計、解除の決まりを選び、RxJS の演算子を使う固定例で二つの板と三つの購読を試す。 |
| 4 | KA Core | 対話システムを MVC で説明 | ゲーム内の代替評価を検証済み | 固定の対話系を三つの役に対応させ、二つのビューを同じ状態から得る理由を実行結果から見分ける。 |

`tests/events.test.js`、`tests/mvc-lantern.test.js`、`tests/callback-signs.test.js` は各固定模型の一部を検査する。前提と出典は[既存の調査](fpl-event-driven.md)を参照。未照合は未実装の証拠ではない。

依頼1092は [MDN のタイマー](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)と [実行モデル](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model)を参考に、外部の板の印と処理中に予約した知らせの送信元・対象・増分を１つの FIFO 行列で扱う。`tests/event-origin-arguments.test.js` で２順序、処理値、送信元と引数、途中記録を検査。実ブラウザーの複数タスク源・マイクロタスク・正確なタイマー順序や API 実装は評価しない。

依頼1102は [MDN のイベント](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Events)、[ポインターの押下](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointerdown_event) と [Node.js のイベント処理](https://nodejs.org/learn/asynchronous-work/the-nodejs-event-emitter)を参考に、案内板・携帯地図・人形・受付で１つの係を登録・解除し２つの知らせを処理する。処理時に登録を確認する単一 FIFO の仮定は教材独自で、各 API・ジェスチャー・ロボットやサーバーの挙動を再現しない。`tests/event-worlds.test.js` は待機中の解除、FIFO、誤登録と復元を検査する。

依頼1102の比較は、[Linux カーネルの入力イベント](https://docs.kernel.org/input/event-codes.html)に見られる状態変化の通知を手がかりにした固定模型。時刻０・２に現在の状態を読む場合、変化を控えて後で読む場合、通知時に係が登録済みの場合、通知後に登録する場合を短い信号と持続する信号で比べる。控えは時刻１に立って時刻２に読まれ、通知は変化時のみ発生すると仮定する。特定の言語や実 API の挙動全体を表さず、実際には登録時に状態を確認する方式や、通知の損失もあり得る。`tests/event-polling-comparison.test.js` は８条件と途中復元を検査する。

依頼 `workshop-brief-signals` の操作、検証、評価の範囲は[見回りの間に消えた合図を受け取る](workshop-brief-signals-audit.md)を参照。

依頼 `workshop-two-news-sources` の操作、検証、評価の範囲は[外の鐘と予約の知らせを一つの係へ届ける](workshop-two-news-sources-audit.md)を参照。

依頼 `workshop-cistern-views` の操作、検証、評価の範囲は[一つの水槽の状態を二枚の板に伝える](workshop-cistern-views-audit.md)を参照。

依頼 `workshop-signal-subscriptions` の操作、検証、評価の範囲は[届く知らせを選んで板の合計を更新する](workshop-signal-subscriptions-audit.md)を参照。
