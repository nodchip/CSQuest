# 東の船着き場の便を、早い順に探そう

CS2023 の SE-Design を扱う。

## 検証の根拠

同じ四件を二つの問い合わせで読む。SQLite 3.53.4では索引前は全行走査と一時B木、複合索引後はカバリング索引で東門を検索した。開き直したファイルの結果も3番14時、4番16時、1番18時で一致した。操作は手順の模型で、実データベースの速度は計測しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite: EXPLAIN QUERY PLAN](https://sqlite.org/eqp.html)
- [SQLite: Query Planning](https://sqlite.org/queryplanner.html)
