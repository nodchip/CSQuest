# 谷を手分けして、一度ずつ見回る

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

入口から橋と林を同じ層に入れ、別々に展開する。二つの報告から井戸の重複と既出の入口を省く。次に塔まで3辺と数え、重み9の直通路を加えた模型では辺数が減っても時間が増えることを計算する。固定の小さいグラフであり、任意の分散探索や実行性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定6地点の照合 | 直接 | Pythonの集合でA→(B,C)→(D,E)→Fの層と、B・CからのDは一つとして数えることを照合。 |

固定の小さい非重みグラフ。大規模な辺分割、分散メモリ、実性能、組合せの枝刈り、ネットワーク解析全般は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 Breadth-first search](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-13-breadth-first-search-bfs/)
