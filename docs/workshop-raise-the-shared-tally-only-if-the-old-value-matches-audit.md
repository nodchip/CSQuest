# 二人が足した荷の数を帳面に残す

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

古い控えの値に基づく上書きと、比較してから書く操作を動かす。東が現在値を読み直し、二つの増分が残ることを確かめる。完了の印と荷の値を別々に書く模型で、公開順が異なると読み手に何が見えるかを比較する。ABA、実機順序の網羅や性能は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 標準C++の比較交換 | 直接 | std::atomic<int> の比較交換で9→10に成功、旧期待値9の比較が失敗して期待値10を受け取り、再試行で11になることをClang C++20で照合した。 |

固定の整数一つの比較交換と公開の模型。実機の命令の種類、ABA、任意のメモリ順序や進行の保証、実際の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft atomic operations on types](https://eel.is/c++draft/atomics.types.operations)
