# 一つの計測器を次の係に安全に引き継げました

CS2023 の PDC-Coordination を扱う。資源の持ち手を一人ずつ決め、使える時と返す時を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 資源と所有の固定例 | 直接 | C++の一意な所有を移す例と、例外時の範囲の後片づけを確認した。 |

一つの道具の固定例。一般の所有権管理、C++コードの記述、実際の破損、強制停止後の後片づけとシステム全体の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft unique_ptr](https://eel.is/c++draft/unique.ptr)
- [C++ draft scoped lock](https://eel.is/c++draft/thread.lock.scoped)
