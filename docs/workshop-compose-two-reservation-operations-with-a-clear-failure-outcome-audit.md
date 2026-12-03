# 舟の席と荷物の場所を、揃えて確かめよう

CS2023 の SE-Design を扱う。

## 検証の根拠

席と置き場に空きがある場合、荷物が断られる場合、補償が未確認の場合に観測できる返事を計算する。同じ番号の再送で二重に確定しないことを確認する。実際の分散トランザクションや運用の障害復旧は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SE-Design 対応表](coverage-se-design.md)
