# 見本をたどり、冬と夏の棚の係を探す

CS2023 の DM-NoSQL と DM-Modeling を扱う。名前・見本・棚の関係を入れた小さな固定グラフを探索し、関連をたどる仕事と鍵・関係表で読む仕事を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 関係のモデル化 | 採取者・見本・棚の種類、二辺の向き、関係の属性を区別する | Neo4j の頂点・辺とパターン |
| 関係をたどる | 冬の棚で三経路・二人、夏の棚で一経路・一人を確かめる | 既存 graphExpectedPaths の接続を架空の棚の経路に使用 |
| 保存先の選択 | 地図全体への鍵アクセス、見本の関係の探索、表の制約と複数表の取引を比べる | S3 の鍵、Neo4j パターン、PostgreSQL の取引 |

固定グラフで二辺の経路を選ぶ代替評価。Cypher・SQL の自由な記述、すべてのグラフ、可変長の効率比較、NoSQL の全製品や実際の負荷・費用・運用の評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Neo4j Cypher のパターン](https://neo4j.com/docs/cypher-manual/current/patterns/)
- [Amazon S3 オブジェクトの鍵](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html)
- [PostgreSQL の取引](https://www.postgresql.org/docs/current/tutorial-transactions.html)
