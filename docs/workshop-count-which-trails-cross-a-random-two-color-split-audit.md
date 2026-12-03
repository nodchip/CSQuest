# 見張り所を二色に分けて道を数えよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 二分 | 頂点の色のビットを一つずつ変更し、異なる色を結ぶ辺を数える。 |
| 全列挙 | 独立な16通りと、色を全部そろえる2通りの分布を比較する。 |
| 標本 | 再現用乱数で十・千回を抽出し、理論の平均と最大を既存のcutLabStatsでも照合。 |

小さい固定の輪。一般の確率保証の証明や任意のグラフの最大カットの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Randomized Algorithms](https://ocw.mit.edu/courses/6-856j-randomized-algorithms-fall-2002/)
