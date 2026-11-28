# 二つの箱の境目も含めて温度を計算できました

CS2023 の PDC-Algorithms を扱う。境目の値を渡して温度の変化を二刻み計算し、同じ条件の参照値と照合した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定1次元の参照計算 | 代替 | Pythonで初期0/0/8/0/0/0→0/2/4/2/0/0→0/2/3/2/0/0。整数切り捨て、両端0。境界は位置3と4。 |

独自の整数の温度模型。物理系の精度や実際の微分方程式の証明を保証しない。多体・遺伝的手法・乱数法、実性能、自由なコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Finite Difference Approximations](https://ocw.mit.edu/courses/18-336-numerical-methods-for-partial-differential-equations-spring-2009/pages/lecture-notes/)
