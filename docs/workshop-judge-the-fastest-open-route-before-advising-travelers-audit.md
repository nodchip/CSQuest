# 用途に合う経路の正しさと効率を確かめられました

CS2023 の PDC-Evaluation を扱う。経路案内の目的に合う正しさを選び、仕事の量と実際の応答時間を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 重み付き経路への実行 | 直接 | Pythonの固定24×24有向隣接地図、閉じた区画を除く。最小候補のヒープと全探索のDijkstraで、出発3条件の値141、137、126が一致。出発0,0のヒープ取り出し619、比較走査149,331は違う処理単位。 |

固定地図・非負の時間。交通の変化、異なる地図、最悪時の保証、実時間、同時要求や並行実装の性能、汎用の検証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Dijkstra 1959](https://www.cs.yale.edu/homes/aspnes/classes/223/notes/graph-search/dijkstra.pdf)
