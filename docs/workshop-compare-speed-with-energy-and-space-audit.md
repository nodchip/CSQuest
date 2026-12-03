# 知らせを届ける二つの台を選び比べよう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 速さと応答 | 固定の応答分布を構成し、処理率と中央値、95パーセンタイルを件数別に計算する。 |
| エネルギー | 平均の力と長さから全体の消費を求め、準備の待ちを含めた場合と比べる。 |
| 条件 | 95%の応答、100枠の記憶、400件/刻の処理率をまとめて検査する。 |
| 同条件で測る | 完了数をそろえ、台の内部と道を含む範囲の差を確かめる。 |

教材の応答分布とエネルギーを使う模型。実負荷の再現、機器の実測、自由な測定計画は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SPEC Power and Performance Methodology](https://www.spec.org/power/docs/1.12/SPEC-Power_and_Performance_Methodology.pdf)
- [SPECpower Result File Fields](https://www.spec.org/osg/power/docs/SPECpower_ssj2008-Result_File_Fields.html)
