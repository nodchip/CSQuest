# 二つの帳面の在庫を正しく引き継げました

CS2023 の PDC-Programs を扱う。二つの更新をひとまとまりにし、確定前と確定後の再開を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| トランザクションの回復 | 直接 | Python SQLite で未確定のまま接続を閉じて再接続し、西9・東7を確認。二つの更新を確定した後の再接続では西6・東10を確認した。 |
| 逐次と故障 | 代替 | 固定された性質の区別を選ぶ。任意の状況の理由説明は直接評価しない。 |

一つのSQLiteファイルの正常な接続終了による固定例。実機の急な電源断、ファイル破損、分散合意、一般の安全性や回復は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Transactions](https://www.sqlite.org/lang_transaction.html)
- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html)
