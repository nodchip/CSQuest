# 人形と息を合わせて布を運ぼう

CS2023 の AI-Robotics を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 間隔 | 二者の進む分を刻ごとに引き、四歩と六歩の両方を比較。 |
| 合図 | 明示の声・札、足の動きによって判断が異なることを確認。 |
| 協働 | 時刻表だけで動く場合と、人が持ち替えているときに待つ場合を比較する。 |

固定の人形模型。実機の制動や人との安全な作業条件、規格への適合は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [共同作業空間の距離監視に関する NIST 研究](https://www.nist.gov/publications/implementing-speed-and-separation-monitoring-collaborative-robot-workcells)
