# みんなが仕事を終えられるように、工具を貸す

CS2023 の OS-Concurrency を扱う。四つの条件を確認してデッドロックに備える。貸出しの判断では、今すぐ全員が進めることに加え、誰かが終えて資源を返せば残りの仕事も順に終えられるかを確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 既存資源で完了する順序 | 直接 | 三本でAの最大要求3、Bの最大要求2。割当て1・1ではB→A、2・1では安全な完了順なしと模型で照合する。 |
| 四条件と緩和策 | 代替 | 四条件と、予防・回避・検出後の回復を区別し、公平な受付の利点と成立条件を選ぶ。 |

最大要求数が既知で、終了時に工具が返る有限の例。安全な順序が見つからないことは、すでに全員が相手を待って停止したという判定ではない。任意の資源と要求の分析、待ち時間の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Common Concurrency Problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)
- [Dijkstra, The Mathematics Behind the Banker's Algorithm](https://www.cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD623.html)
