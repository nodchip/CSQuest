# 二つの鍵をそろえて帳面仕事を始める

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

取得順を切り替えて一手ずつ鍵を取得し、循環待ちと片方だけが待つ場合を比較する。部分取得の返却と、管理役が組をまとめて渡す場合を比較する。試行時刻を変え、同時の再試行の反復と、ずらして一人が進める例を確認する。一般の公平性、確率や実機性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの固定ロック | 直接 | Pythonの状態探索、Clang C++20の std::scoped_lock に同じ二つの鍵を逆順でも渡し、二人の1,000回ずつが完了したことを確認した。 |

二つのロックの固定例。ほかの資源、ランダム再試行の確率、公平性や任意のデッドロックは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft std::lock](https://eel.is/c++draft/thread.lock.algorithm)
- [C++ draft scoped_lock](https://eel.is/c++draft/thread.lock.scoped)
