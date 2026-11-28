# 記録を守りながら、外の係に相談できました

CS2023 の PDC-Coordination を扱う。ロックを返す条件を決め、外の処理中に変わったかもしれない記録を確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 範囲と呼出し | 直接 | Clang C++20 でロックガード中の例外を捕捉してから同じ鍵を取得し、値42読取りと鍵を取り直すコールバックの43を確認した。 |

一つの固定C++例と選択式教材。任意の重なり、すべての競合、ロックを置けない状況や実アプリでの性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft lock_guard](https://eel.is/c++draft/thread.lock.guard)
- [C++ Core Guidelines CP.22](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#cp22-never-call-unknown-code-while-holding-a-lock-eg-a-callback)
