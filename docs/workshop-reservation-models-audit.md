# 作り方を変えても予約を一度だけ確定する

CS2023 の FPL-Parallel を扱う。同じ予約の検査を、手続き型、反応型、メッセージによる処理で共有する。記録を変えない計算に、順序の調整を組み合わせて競合しない構成を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 制御の違い | 一連の入力と EventTarget の通知、Worker のメッセージで同じ返信。再送で在庫を減らさない | 実際の Node EventTarget、Worker、固定の純粋な更新 |
| 読みと確定 | 残り1を別々に参照すると2件に受理を出す。順に確定すれば1件 | 固定の両状態を計算 |
| 並行プログラムの正しさ | 確認と更新を同じ鍵で保護、または一つの受付が更新 | 実 Node Worker の共有 mutex と、別の Worker で順に受けるメッセージで同じ四件を実行。残り1の競合では一人だけ受理。[共有のしくみ](workshop-shared-counter-audit.md)、[受信箱](workshop-confirmed-parcels-audit.md) |

二つの並行モデルを固定の仕様から組む代替評価。任意の並行コード、メッセージの永続化、再起動、飢餓や一般の安全性の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [WHATWG DOM EventTarget](https://dom.spec.whatwg.org/#interface-eventtarget)
