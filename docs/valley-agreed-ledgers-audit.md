# 二つの村で取引の決定をそろえる

CS2023 の DM-Distributed を扱う。分散取引の共通決定と、写しが更新を受け取る時刻を混同しないよう、別々に試す五場面。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 準備と停止 | 両者の準備、調整役の停止と待ち、記録した確定が別時に届くことを比較 | 既存 twoPhaseStep、Oracle 分散取引 |
| 一方が拒否 | 一人が作業済みでも両方に取消が届く条件を試す | 既存 twoPhaseStep、Oracle 分散取引 |
| 複製と読取り | 配送が止まった時は本館3・分館4、配送後は双方3を確認。固定した三写しで一更新の読み先を比べる | 既存 replicaStep と quorumStep。Dynamo は複製と整合性を考える実例 |

固定入力を使い、独立したコピーに一つの更新が起きる場合を評価する。実プロトコルの参加者復旧や強制決定、多数の故障、並行更新、因果順、時刻付き版管理や強い整合性の実証は評価しない。固定の三コピーの重なりを、Dynamo の代替ノードや競合解決を含む一般の保証とは同一視しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle の分散取引](https://docs.oracle.com/en/database/oracle/oracle-database/19/admin/distributed-transactions-concepts.html)
- [DeCandia ら Dynamo 論文](https://www.amazon.science/publications/dynamo-amazons-highly-available-key-value-store)
