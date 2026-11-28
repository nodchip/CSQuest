# 深さと幅の違いを使い、探す費用を比べられました

CS2023 の AL-Foundational を扱う。同じ木を二通りで探索し、全節を見る費用と最短の枝を知る場合を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 7節の二つの検索 | 直接 | PythonでDまでDFS3・BFS4、Gまでどちらも7節。左右の枝が分かっていればA→C→Gの3節。 |
| 原典にある計算量の記述 | 直接 | 原典の log_b n という表記は完全b分木の高さの目安。誘導なしで最悪時に全節を訪れるDFS/BFSの訪問数はO(n)。教材は高さと探索の仕事を分ける。 |

七つの節の固定の木と、誘導がない探索の最悪時。巡回するグラフ、枝の同値、最も性能のよい実装、一般の説明やコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 BFS](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-13-breadth-first-search-bfs/)
- [MIT 6.006 DFS](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-14-depth-first-search-dfs-topological-sort/)
