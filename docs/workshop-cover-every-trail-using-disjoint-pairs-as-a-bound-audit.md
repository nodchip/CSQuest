# 道を見張る目印を置き、必要な数を見積もろう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| マッチング | 道を順に選び、同じ端は使わず両端を追加する。 |
| 下界 | 離れた辺の数、両端集合の大きさと全列挙による最適値を計算。 |
| 被覆 | 追加する前後に、両端が未選択の道を確認する。 |

小さな固定例。一般の2近似の証明や大規模グラフの性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Approximation Algorithms](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/resources/lecture-17-approximation-algorithms/)
