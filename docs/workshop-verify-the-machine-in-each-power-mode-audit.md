# 計算機の休ませ方を測って選べました

CS2023 の AR-SEP を扱う。画面と本体の設定をそれぞれ確かめ、同じ一日の条件で電力量を比較した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 公式の基準と点検 | 直接 | ENERGY STAR 9.0（2025年10月27日発効）Table 3で、対象の机用製品の画面休止15分以内、本体の低電力30分以内を照合した。 |
| 工房での別の使用量モデル | 直接 | Python有理数で固定時間による日次132.6、171.6 Whと年差14.235 kWhを照合した。規格の適合試験や定義済み重みとは別の仮試算。 |

規格の一部を引用した固定教材。機種の認証、規格の全項目、実機、測定器と実際の動作条件、環境影響全体は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ENERGY STAR Computers Specification 9.0](https://www.energystar.gov/sites/default/files/2025-01/ENERGY%20STAR%20Computers%20Version%209.0%20Final%20Specification.pdf)
- [ENERGY STAR Current Computer Criteria](https://www.energystar.gov/products/computers)
