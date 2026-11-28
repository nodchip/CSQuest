# 二つの鍵を使う仕事を安全に始められました

CS2023 の PDC-Coordination を扱う。鍵がそろう条件を比べ、循環待ちと再試行の衝突を扱った。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの固定ロック | 直接 | Pythonの状態探索、Clang C++20の std::scoped_lock に同じ二つの鍵を逆順でも渡し、二人の1,000回ずつが完了したことを確認した。 |

二つのロックの固定例。ほかの資源、ランダム再試行の確率、公平性や任意のデッドロックは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft std::lock](https://eel.is/c++draft/thread.lock.algorithm)
- [C++ draft scoped_lock](https://eel.is/c++draft/thread.lock.scoped)
