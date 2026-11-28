# 作業が途中で止まっても、棚のつながりを戻す

CS2023 の SF-Reliability を扱う。ファイル管理のredo模型と、SQLiteのrollback journalによるローカルプロセス実験を比較した。実験は一時領域に作った台帳だけを使い、確定前にjournalが存在したことも確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 先行記録の更新 | 直接 | 既存のファイル管理模型の停止点をすべて調べ、記録なしの不整合、確定前の保持、確定後の再適用を照合する。 |
| ロールバックの実験 | 直接 | SQLiteのDELETEジャーナル、synchronous FULLで別プロセスを確定前と後に終了し、ファイルを開き直す。結果は4/0と1/3で、両方のintegrity_checkがok。 |

OS・装置の電源断や他のSQLite設定を網羅しない。ファイルシステム模型は実際のファイルデータの保証を示さない。任意の復旧構成の実装、管理画面の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Journal](https://docs.kernel.org/filesystems/ext4/journal.html)
- [SQLite Atomic Commit](https://sqlite.org/atomiccommit.html)
