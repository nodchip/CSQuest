# 帳面が混み合う時の取引方法を選べました

CS2023 の PDC-Coordination を扱う。二人で同じ帳面を更新する場合に、版チェックと事前確保を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| SQLiteの二接続 | 直接 | 版が同じキーへの古い更新は更新0行、別キーの正しい版は更新1行を確認。BEGIN IMMEDIATE の後、別接続は SQLITE_BUSY、先行コミット後に書き込みを開始できた。 |

固定の一つのSQLiteファイル。複数行の分離特性、予測される性能、実サービスの並列性、すべての競合や再試行は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite transactions](https://www.sqlite.org/lang_transaction.html)
