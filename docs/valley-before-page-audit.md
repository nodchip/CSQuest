# 頁より先に変更を控える

CS2023 の DM-Internals を扱う。バッファの書出し方針、頁とログを耐久化する順、障害前に確定したかどうかで復旧結果を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二軸の方針 | STEAL で未確定の頁が残り得る。NO-FORCE で確定済みの頁が失われ得る | CMU のバッファ方針 |
| ログと頁を保存する順 | 更新頁には当該ログ。確定通知には確定までのログが先 | PostgreSQL WAL、CMU |
| 復旧と備え | 単一取引の確定前と確定後のスナップショット。ログを失う場合は別の控え | PostgreSQL WAL、固定モデル再生 |

単一取引・固定の頁とログの表で判定を評価する。バッファやログ管理の実装、並行取引、書出し時間の測定、保存媒体を失ったときの実データ復旧は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL Write-Ahead Logging](https://www.postgresql.org/docs/current/wal-intro.html)
- [CMU Database Logging](https://15445.courses.cs.cmu.edu/spring2026/notes/22-logging.pdf)
