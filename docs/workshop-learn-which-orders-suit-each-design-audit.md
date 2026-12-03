# 前の注文を手がかりに作業台を選ぼう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 境目の学習 | 六件から三つの境目の誤りを計算する。 |
| 未知の注文 | 別の四件でも同じ計算を行い、境目2が外す注文を表示する。 |
| 選定 | 二件の時間とエネルギーの平均を計算し、異なる締切を比較。 |
| 確認 | 固定した新しい観測13で、締切が守れるか判定する。 |

試行の観測13は既存の模型値。自分で特徴を設計して測定する技能や、汎化性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Williams et al., Roofline model](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.html)
- [ArchGym paper](https://arxiv.org/abs/2306.08888)
- [MIT Timeloop and Accelergy](https://accelergy.mit.edu/tutorial.html)
