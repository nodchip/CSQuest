# 帳面を書き替える順を決める

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

版を読んでから二人が書き替えると、後の古い更新が拒否され、読み直しで両方の変更が残る。事前予約では片方が待ち、予約取得後の値で書き替える。重なる札と別々の札で固定の作業量と待つ刻みを比較する。SQLiteの実行は別記録。実時間や一般の競合は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| SQLiteの二接続 | 直接 | 版が同じキーへの古い更新は更新0行、別キーの正しい版は更新1行を確認。BEGIN IMMEDIATE の後、別接続は SQLITE_BUSY、先行コミット後に書き込みを開始できた。 |

固定の一つのSQLiteファイル。複数行の分離特性、予測される性能、実サービスの並列性、すべての競合や再試行は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite transactions](https://www.sqlite.org/lang_transaction.html)
