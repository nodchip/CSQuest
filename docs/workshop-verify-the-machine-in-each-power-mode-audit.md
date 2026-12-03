# 灯りと道具が休む時刻を確かめよう

CS2023 の AR-SEP を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 設定 | 二つの時間を別に比較し、片方ずつ条件を外す設定を試す。 |
| モード別の量 | 四つの電力と使用時間の積を足し、休む時間・待つ時間が長い日を比較。 |
| 根拠の範囲 | 休止時刻、使用量、ライフサイクルの違いを表示する。 |

架空の設定・電力量で計算する。適用規格の機器別適合、計器の較正や実際の認証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ENERGY STAR Computers Specification 9.0](https://www.energystar.gov/sites/default/files/2025-01/ENERGY%20STAR%20Computers%20Version%209.0%20Final%20Specification.pdf)
- [ENERGY STAR Current Computer Criteria](https://www.energystar.gov/products/computers)
