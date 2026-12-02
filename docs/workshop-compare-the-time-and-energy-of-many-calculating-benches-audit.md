# 荷札を早く数え、灯りの油も節約する

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

作業台数から時間と油の量を算出する。80枚を束の大きさ1、40、20で分け、手渡し回数と稼働台数を出す。作業完了後、離れた記録所からの往復時間1刻または4刻を足し、確定時刻を比較する。固定時間・平均消費の模型で、実機での消費測定や障害時の合意は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ仕事量での仮定 | 代替 | 8秒×7 W=56 J、3秒×20 W=60 J、80÷8=10件/秒、80÷3は約26.7件/秒。これは電力量の実測ではない。並行数と処理時間は別のNodeの固定実測で検証した。 |

時間と平均電力を仮定した模型。実際の電力、容量増加に伴う消費、待機を含む範囲、複数拠点の条件や自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [DOE Data Center Metering](https://www.energy.gov/femp/articles/data-center-metering-and-resource-guide)
- [Raft](https://raft.github.io/raft.pdf)
