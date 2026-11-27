# 離れた台帳を結んで注文を調べる

CS2023 の DM-Distributed を扱う。既存の分割配置・異種接続・分散結合の試行を、谷の四つの操作として一つの依頼にする。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 分割配置 | 四鍵の経路を実際の振り分け関数で比較する | 既存 shardFor、Oracle の分散 DB |
| 異種接続 | 方式の違い・仲介・遠隔停止を選び、6束または未取得を確かめる | 既存 federatedResult、Oracle の異種接続 |
| 役割と結合 | 受付の依頼順を四枚の札で作り、疎な三注文と密な六注文の転送量を比較 | 既存 distributedStep、Oracle の分散問い合わせ |

この模型での同じ種類と異なる種類は接続の違いに絞る。SQL 方言、型の変換、費用推定、遅延、並列な読み取り順、複雑な実機の分割・レプリカ設計は評価しない。費用は等しい単位と仮定し、送信個数を比較する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle 分散 DB の役割と接続](https://docs.oracle.com/en/database/oracle/oracle-database/19/admin/distributed-database-concepts.html)
- [Oracle 分散問い合わせのチューニング](https://docs.oracle.com/en/database/oracle/oracle-database/19/admin/developing-applications-for-a-distributed-database-system.html)
