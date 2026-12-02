# 道しるべが点かないわけを調べよう

CS2023 の SPD-Embedded を扱う。

## 検証の根拠

- 時計の更新が止まる場合と、点灯の指示に対して光が出ない場合を別々に起こす。更新時刻と光から異変を見分け、係に知らせる。
- 同じ時計を使う二つの確認と、独立した鐘を使う確認を比べる。共通の情報源が止まった場合、別の手掛かりが得られない場合を試す。

架空の仕掛けで停止と通知を比較する。実機の故障率、安全性の認証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
