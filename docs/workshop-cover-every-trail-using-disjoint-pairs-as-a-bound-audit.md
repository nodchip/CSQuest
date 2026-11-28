# 全ての道を覆い、最少個数からの離れ方を確かめました

CS2023 の AL-Strategies を扱う。選んだ道の端で全部を覆い、最適に必要な数の下限から近似の条件を調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の四地点で反例と最適性 | 直接 | Pythonで全16集合を照合し、最小2個。A―BとC―Dのマッチングの端を取る方法は4個で覆う。各辺が別の目印を一つ必要とする下限を使う。 |

単純無向グラフの非重み付きの固定例。一般の近似アルゴリズム、多項式時間の証明、重みの異なる問題、自由な実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Approximation Algorithms](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/resources/lecture-17-approximation-algorithms/)
