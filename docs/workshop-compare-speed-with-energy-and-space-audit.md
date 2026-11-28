# 速さだけで決めず、仕事に使った力と場所を比べる

CS2023 の AR-Performance-Energy を扱う。同じ仕事を比べるとき、件数と応答時間、エネルギーと電力、記憶の量と通信の量を別々に確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 速さ、電力、容量と通信 | 代替 | 固定の比較表で500/400件毎秒、p95 50/30ms、18/12.5J、128/64MiBの条件を比較し、測る範囲を選ぶ。 |

架空の比較データを扱う。測定された一般の性能、実負荷の再現、実機消費電力、自由な議論や測定計画の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SPEC Power and Performance Methodology](https://www.spec.org/power/docs/1.12/SPEC-Power_and_Performance_Methodology.pdf)
- [SPECpower Result File Fields](https://www.spec.org/osg/power/docs/SPECpower_ssj2008-Result_File_Fields.html)
