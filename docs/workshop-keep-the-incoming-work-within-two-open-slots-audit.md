# 二つの空き枠で工房の依頼を受け渡す

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

二つの空き枠を数え、満員時に三枚目を持ったまま待ち、取り出し後に受け付ける。空の列、通知後に他の読み手が先に取る場合、条件を再確認して取れる場合を操作する。通知のみでは列や空き数が変わらないことを比較する。実コード、並行実行の全順序、公平性は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| C++20 の固定実行 | 直接 | counting_semaphore の二つの許可を使い切り、返却後に再度取得した。別スレッドで condition_variable::wait が保護した条件を待ち、更新通知後に42を処理した。 |

小さい固定模型と標準C++の別の実行例。任意の並行キューのコード、スケジューラー、公平性、スループット、あらゆる同期誤りは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft semaphore](https://eel.is/c++draft/thread.sema)
- [C++ draft condition variable](https://eel.is/c++draft/thread.condition.condvar)
