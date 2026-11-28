# 工房の空きに合わせて、すべての依頼を受け渡せました

CS2023 の PDC-Coordination を扱う。空き枠を使って札を追加し、通知の後も列から読める条件を確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| C++20 の固定実行 | 直接 | counting_semaphore の二つの許可を使い切り、返却後に再度取得した。別スレッドで condition_variable::wait が保護した条件を待ち、更新通知後に42を処理した。 |

小さい固定模型と標準C++の別の実行例。任意の並行キューのコード、スケジューラー、公平性、スループット、あらゆる同期誤りは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft semaphore](https://eel.is/c++draft/thread.sema)
- [C++ draft condition variable](https://eel.is/c++draft/thread.condition.condvar)
