# 隣の箱に温かさがどう伝わるか調べる

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

境目の札を渡さない試算と渡した試算を比べる。次の温度は前の刻の値を用いて計算し、両側の結果がそろった時にだけ公開する。二刻をひと続きの逐次計算と照合し、交換した札の枚数も数える。整数の簡略模型であり、物理的精度、微分方程式の証明や実際の通信性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定1次元の参照計算 | 代替 | Pythonで初期0/0/8/0/0/0→0/2/4/2/0/0→0/2/3/2/0/0。整数切り捨て、両端0。境界は位置3と4。 |

独自の整数の温度模型。物理系の精度や実際の微分方程式の証明を保証しない。多体・遺伝的手法・乱数法、実性能、自由なコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Finite Difference Approximations](https://ocw.mit.edu/courses/18-336-numerical-methods-for-partial-differential-equations-spring-2009/pages/lecture-notes/)
