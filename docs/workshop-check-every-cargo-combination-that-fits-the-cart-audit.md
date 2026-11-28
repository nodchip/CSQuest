# 荷車に載せられる中で、最も価値の高い組を選べました

CS2023 の AL-Strategies を扱う。条件を満たす候補を漏れなく見て、最も価値の高い組を見つけた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 全組の照合 | 直接 | Pythonで全16部分集合を列挙。重量5以内で最大価値11を返すのはA+Bだけ。重さ6で価値13の組は除外。 |

固定の四候補。非常に大きな入力への実用性、自由な列挙、コードの実装、一般の最適化性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 Dynamic Programming II and knapsack](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/lecture-18-dynamic-programming-part-4-rods-subset-sum-pseudopolynomial/)
