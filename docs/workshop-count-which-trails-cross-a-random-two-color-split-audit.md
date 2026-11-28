# 無作為に分けた時の平均と、最良の並びを確かめました

CS2023 の AL-Strategies を扱う。確率から平均を求め、一回の観測、標本平均、最善の結果を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 全列挙と固定の疑似乱数 | 直接 | Pythonで輪の4辺の全16割当てを検査。0本2、2本12、4本2で期待2。Random(92)の1,000回では平均2.044。 |

固定4地点と一つの種。一般の最大カットの性能・乱数検証、任意の負荷や自由な実装、最適の解が得られる保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Randomized Algorithms](https://ocw.mit.edu/courses/6-856j-randomized-algorithms-fall-2002/)
