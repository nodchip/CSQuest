# 向かい合う伝令に手紙を渡してもらう

CS2023 の PDC-Communication を扱う。

## 検証の根拠

初期状態から送受の対を成立させて一歩ずつ進む。二人が送信から始めると受信がなく、乙を受信からに切り替えると二通を渡せる。次にできる操作がない二つの事例を、未処理の手紙数で区別する。固定した二者だけを扱い、任意の形式モデルや障害、公平性は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 有限状態の列挙 | 代替 | Pythonで初期状態から到達可能な位置を検査した。両者が送信から始める模型は初期1状態が未完了終端、片方を先に受信へ替えた模型は3状態で正常完了する。 |

二人が各1回送り受け取る有限模型。CSPの記述、無限の実行、公平性、通信路の故障、任意の設計やプログラムは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Hoare Communicating Sequential Processes](https://www.cs.cmu.edu/~crary/819-f09/Hoare78.pdf)
- [MPI point-to-point](https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report/node53.htm)
