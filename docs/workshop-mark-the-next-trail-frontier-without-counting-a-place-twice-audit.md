# 違う道から見つけた地点を一度ずつ調べられました

CS2023 の PDC-Algorithms を扱う。同じ距離の地点を分け、次へ進む場所の重複を除いた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定6地点の照合 | 直接 | Pythonの集合でA→(B,C)→(D,E)→Fの層と、B・CからのDは一つとして数えることを照合。 |

固定の小さい非重みグラフ。大規模な辺分割、分散メモリ、実性能、組合せの枝刈り、ネットワーク解析全般は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 Breadth-first search](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-13-breadth-first-search-bfs/)
