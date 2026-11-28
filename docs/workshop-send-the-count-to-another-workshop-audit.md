# 離れた工房に荷の数を確かめられました

CS2023 の PDC-Programs を扱う。離れた相手に依頼を渡す内容を選び、返信がない場合と同じ依頼を再送した場合をたどった。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同一マシン上の HTTP | 直接 | Node.js の送信側と受信側を localhost でつなぎ、同じ A を二度送信し、成功応答7が二つで受信側の計算が一つとなることを確認した。 |

ゲームの損失場面は模型。実測は同一ホスト内で、処理結果をメモリで保持した成功応答の再送例。別マシンの通信、認証、永続化、同時更新、一般の一度だけの実行は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [HTTP Semantics §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)
