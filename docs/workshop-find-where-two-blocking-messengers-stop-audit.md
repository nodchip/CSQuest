# 二人の伝言が止まった理由を突き止められました

CS2023 の PDC-Communication を扱う。同期的な送受信の二条件をたどり、何もできない未完了と、全通信の完了を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 有限状態の列挙 | 代替 | Pythonで初期状態から到達可能な位置を検査した。両者が送信から始める模型は初期1状態が未完了終端、片方を先に受信へ替えた模型は3状態で正常完了する。 |

二人が各1回送り受け取る有限模型。CSPの記述、無限の実行、公平性、通信路の故障、任意の設計やプログラムは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Hoare Communicating Sequential Processes](https://www.cs.cmu.edu/~crary/819-f09/Hoare78.pdf)
- [MPI point-to-point](https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report/node53.htm)
