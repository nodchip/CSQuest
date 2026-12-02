# 箱を増やす前に、仕事と棚の広さを見積もろう

CS2023 の AL-Complexity を扱う。各記法が要求する不等式と、その不等式が成り立つ範囲を確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 作業と補助マスの固定式 | 固定例 | すべての整数 n ≥ 1 で 3n² ≤ 3n² + 2n + 7 ≤ 12n²、かつ 2n + 5 ≤ 7n。表の四例だけでは全範囲の根拠にならない。 |

固定式から根拠を選ぶ代替評価。未知のコードからの上界の導出や任意の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [MITの漸近記法](https://ocw.mit.edu/courses/6-438-algorithms-for-inference-fall-2014/fe22c221d3970d565fd98272248f2320_MIT6_438F14_rec1.pdf)

## 操作型での確認

箱の数を操作して作業回数と補助領域を別々に算出する。上下の見積もりに合わない箱数を探し、有限の試験とすべての正の整数に通用する不等式を解説で結びつける。
