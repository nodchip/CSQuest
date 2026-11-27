# 二つの窓口で使う台帳の条件を整える

CS2023 の DM-Core を扱う。共有と検索、更新を行う二つの窓口について、一意性、権限、原子性、同時更新の調整を比較する。既存の四つの台帳模型を同時に操作する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有と検索の目的 | 記録を共通で参照して仕事を続ける案を選ぶ | 保存と検索のほか、制約、権限、複数の担当による利用条件を整理 |
| 四つの利点 | 条件を選んで台帳を試し、記録への影響を確認する | 番号の重複と許可されない閲覧を拒否。片方の更新だけが残ることを防ぎ、二人の増分を記録する |
| 実行と費用 | 数量の移転、二人の操作、運用を比べる | 10・2から7・5への移動で合計は12。両方が0を読んで1を書けば最後は1、順に更新する例は2。実際の保証は設計と設定による |

試験の構成によって、データベースの利点の自由な列挙を代替評価する。例は設定の効果を切り分ける模型で、任意の実際の DBMS の構成、運用、権限や分離水準の保証は追加評価が必要。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL 19 の制約](https://www.postgresql.org/docs/19/ddl-constraints.html)
- [PostgreSQL 19 の権限](https://www.postgresql.org/docs/19/ddl-priv.html)
- [PostgreSQL 19 の取引の解説](https://www.postgresql.org/docs/19/tutorial-transactions.html)
- [PostgreSQL 19 の取引の分離](https://www.postgresql.org/docs/19/transaction-iso.html)
