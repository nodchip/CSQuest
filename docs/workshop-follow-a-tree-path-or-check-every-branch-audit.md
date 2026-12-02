# 谷の分かれ道で探す順を変える

CS2023 の AL-Foundational を扱う。

## 検証の根拠

七つの節の木で深さ優先と幅優先を一歩ずつ進め、左端までの訪問数3と4を確認する。右端までの訪問数7と既知の道を進む3を比べる。広い木で未訪問の控えの最大数をスタックと待ち列から数える。固定木の探索で、任意のグラフ、再帰実装一般の記憶量や実性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 7節の二つの検索 | 直接 | PythonでDまでDFS3・BFS4、Gまでどちらも7節。左右の枝が分かっていればA→C→Gの3節。 |
| 原典にある計算量の記述 | 直接 | 原典の log_b n という表記は完全b分木の高さの目安。誘導なしで最悪時に全節を訪れるDFS/BFSの訪問数はO(n)。教材は高さと探索の仕事を分ける。 |

七つの節の固定の木と、誘導がない探索の最悪時。巡回するグラフ、枝の同値、最も性能のよい実装、一般の説明やコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 BFS](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-13-breadth-first-search-bfs/)
- [MIT 6.006 DFS](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-14-depth-first-search-dfs-topological-sort/)
