# 前の流れを組み替えて砦へ水を届けよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 残余 | 既存のflowFromHistoryで経路を再生し、空きのない水路の拒否を照合。 |
| 逆辺 | 一部の既存流を取り消す経路で、流量が一つ増えることを確認。 |
| 改善 | 固定の線形制約と目的値を入力した角ごとに評価する。 |

固定のネットワークと制約模型。一般の最大流・線形計画法の実装や証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Maximum Flow and Ford–Fulkerson](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/resources/lecture-13-incremental-improvement-max-flow-min-cut/)
