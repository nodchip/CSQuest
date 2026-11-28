# 速さと電力量を比べて計算の方法を選べました

CS2023 の PDC-Evaluation を扱う。同じ仕事の時間、段取り、通信、電力量を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ仕事量での仮定 | 代替 | 8秒×7 W=56 J、3秒×20 W=60 J、80÷8=10件/秒、80÷3は約26.7件/秒。これは電力量の実測ではない。並行数と処理時間は別のNodeの固定実測で検証した。 |

時間と平均電力を仮定した模型。実際の電力、容量増加に伴う消費、待機を含む範囲、複数拠点の条件や自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [DOE Data Center Metering](https://www.energy.gov/femp/articles/data-center-metering-and-resource-guide)
- [Raft](https://raft.github.io/raft.pdf)
