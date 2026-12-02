# 帳面の鍵を返してから外の係に相談する

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

中断時に解放される方式と、正常時だけ返す方式を比較する。写しを取ったあと、鍵を持ったまま外の係を呼ぶ場合と、返してから呼ぶ場合を試す。外の係を待つ間の値の変更を検査し、古い結果の適用を止める。任意の重なりと性能は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 範囲と呼出し | 直接 | Clang C++20 でロックガード中の例外を捕捉してから同じ鍵を取得し、値42読取りと鍵を取り直すコールバックの43を確認した。 |

一つの固定C++例と選択式教材。任意の重なり、すべての競合、ロックを置けない状況や実アプリでの性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft lock_guard](https://eel.is/c++draft/thread.lock.guard)
- [C++ Core Guidelines CP.22](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#cp22-never-call-unknown-code-while-holding-a-lock-eg-a-callback)
