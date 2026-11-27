# 部品が届くまで道具箱の鍵を放す

CS2023 の FPL-Parallel を扱う。実際の Python スレッドで、モニタの鍵と待機、条件を満たさない通知からの再待機、鍵の再取得、開始・終了制御を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実スレッドの制御 | 構築時は未開始、条件待機中は動いているスレッド、join 後は終了 | Python threading.Thread と Condition の実行 |
| 待機と通知 | wait で鍵を放す。空の notify で再確認し、再待機する。notify の直後は送信側が鍵を持つ | Python Condition を二度 notify して検証 |
| ガード | 箱が空なら取り出さず、部品があるときだけ消費する | 条件付きの実スレッドと固定のトレースを比較 |

一つの条件と二つの役の模型。複数の条件変数、スレッドの公平性、任意のモニタの実装や死活性の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python threading Thread objects](https://docs.python.org/3/library/threading.html#thread-objects)
- [Python threading Condition objects](https://docs.python.org/3/library/threading.html#condition-objects)
