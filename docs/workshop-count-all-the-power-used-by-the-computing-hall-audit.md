# 工房の仕事を置く施設を選べました

CS2023 の AR-SEP を扱う。処理の負荷と施設全体の電力を分け、電力の出所が排出の比較を変えることを確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 稼働・待機・施設の計算 | 直接 | Python有理数でIT 5.20、3.65、5.75 kWh、施設 6.76、5.84、9.20 kWhと、運転時排出2.028、2.920、1.460 kg CO₂eを照合した。 |
| 決めた条件で配備を評価 | 代替 | 同じ日次作業、配備先の排出係数、運転と製造の範囲、稼働と待機を選択で評価する。 |

日次の固定仕事量と電力・PUE・排出係数の模型。実施設での年次PUE、時間変動、直接測定、全製造過程や自由な実環境の評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [US DOE Data Center Design Guide](https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design.pdf)
- [GHG Protocol Product Standard](https://ghgprotocol.org/product-standard)
