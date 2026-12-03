# 工房が一日で使った力を数えよう

CS2023 の AR-SEP を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 一日 | 作業・待機・保存通信の電力量をモデルから計算。 |
| 施設 | 同じITの電力量に各施設のPUEを掛けて比較。 |
| 排出 | 配備する場所と電力の排出係数を切り替え、運転時の量を求める。 |

図の電力、時間、排出係数は仮定。実際の製造・輸送、施設測定や電源選定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [US DOE Data Center Design Guide](https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design.pdf)
- [GHG Protocol Product Standard](https://ghgprotocol.org/product-standard)
