# 返事が遅れた注文を、二重に数えずに届け直す

CS2023 の OS-Faults を扱う。別の装置で備える場合と、時間を置いて同じ操作を行う場合では、扱える故障と使う資源が異なる。書込みの再試行では、同じ依頼をすでに処理したかを確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ注文の再送 | 直接 | WindowsのSQLiteで注文Aを4→6として保存し、別の接続の同じ依頼では再度足さず、同じ番号で別の内容は拒否し、最終値6を確認。 |
| 冗長性と費用 | 代替 | 独立した保存場所と再試行、分離と状態の復旧を、故障ごとに選ぶ。 |

SQLiteの実験は順に届く二つの同じ依頼と異なる内容の拒否。複数利用者の競合、実際のOSや装置の耐久性、期限による実験は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html)
- [IETF HTTP Semantics, Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
- [Linux RAID and md](https://docs.kernel.org/admin-guide/md.html)
