# 二つの窓口で同じ取り置き手続きを使う

CS2023 の DM-Querying を扱う。手続きの定義、引数付きの CALL、実行権限、呼び出した後に行う在庫判定を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 定義と呼出し | 台帳側に置いた手続きに CALL で数量を渡す | PostgreSQL CREATE PROCEDURE、CALL |
| 権限と引数 | 許可された人の2束と7束、許可がない人の2束と7束で結果を比較 | PostgreSQL EXECUTE、既存 procedureOutcome の固定モデル |
| 共通の窓口 | 同じ業務規則を使う。競合との一貫性を保証する設計は別途必要 | PostgreSQL のトランザクションの分離、固定場面 |

手続きの呼出し札と出力の固定例を評価する。手続き・SQL の自由記述、権限管理、例外処理、実 PostgreSQL の設定や並行実行の保証は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL CREATE PROCEDURE](https://www.postgresql.org/docs/current/sql-createprocedure.html)
- [PostgreSQL CALL](https://www.postgresql.org/docs/current/sql-call.html)
- [PostgreSQL Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

## 現在の冒険での操作

既存の許可・在庫の判定を再利用する。二つの窓口の読み取りの順を変え、在庫と実際の約束数を別々に確認する。任意のストアドプロシージャの作成、型や権限の全条件、業務での運用保証は扱わない。
