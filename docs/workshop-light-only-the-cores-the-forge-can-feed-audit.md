# 炉が支えられる数の台を灯そう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 二つの上限 | 既存のdarkEvaluateで速さと台の数から電力と処理量を計算し、16.5と13.0を比較。 |
| 力の使い方 | 独立作業と同時に三台までの作業で、働いた台と灯すだけの台を照合。 |
| 長時間 | 温まったときの上限を模型で下げ、同じ設定と低速六台を確認。 |

温度から上限を推定する操作ではない。実装置での測定や正確な熱設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Esmaeilzadeh et al., Dark silicon and the end of multicore scaling](https://doi.org/10.1145/2000064.2000108)
