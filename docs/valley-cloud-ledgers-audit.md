# 村の台帳をつなぎ、止まったときに備える

CS2023 の DM-Core を扱う。倉庫の受付が東西の台帳を読み、遠い保管所で運用する構成を選ぶ固定の五場面。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 保存先と運用先 | 村・外部、単一・複数の配置を交差させ、どこに記録があり誰が維持するかを比べる | Oracle 分散 DB、Amazon RDS の責任分担 |
| 接続と停止 | 同種の受付が遠隔停止で合計を返せない場合と、異種を仲介して6束を得る場合を試す | 既存の federatedResult と固定2先の例 |
| 待機・復元・役割 | 故障時に待機系を使う場合、誤削除を同期した場合、削除直前へ復元する場合を比べる | Amazon RDS Multi-AZ、復元と再接続 |

ゲーム内では正しい構成、合計と可用性の条件、復元方法を選んで判定する。実際に RDS や分散 DB を構築しての障害時間、整合性、費用、バックアップの完全性と実データの保証は評価しない。待機系を平常時の読み取りに使わないのは単一待機系を持つ製品の構成例。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle の分散 DB](https://docs.oracle.com/en/database/oracle/oracle-database/19/admin/distributed-database-concepts.html)
- [Amazon RDS の責任分担](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html)
- [Amazon RDS の単一待機系](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html)
- [Amazon RDS の指定時点への復元](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html)
