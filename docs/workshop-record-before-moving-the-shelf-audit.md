# 作業が途中で止まっても、棚のつながりを戻す

CS2023 の SF-Reliability を扱う。ファイル管理のredo模型と、SQLiteのrollback journalによるローカルプロセス実験を比較した。実験は一時領域に作った台帳だけを使い、確定前にjournalが存在したことも確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 先行記録の更新 | 直接 | 記録なしの停止点を変える。記録ありでは一手ずつ操作し、確定印の前後で復旧後の棚を比べる。 |
| 在庫と取り置き | 模型と別実験 | ゲーム内で一組の確定と個別の確定を比べる。別途行った SQLite のロールバック実験では確定前と後で開き直した値が4/0と1/3で、両方の整合性検査が通った。 |
| 別の書庫の控え | 代替 | 作業の中断と保管棚の喪失を選び、控えの有無で戻せる版が変わることを確かめる。 |

OS・装置の電源断や他のSQLite設定を網羅しない。ファイルシステム模型は実際のファイルデータの保証を示さない。任意の復旧構成の実装、管理画面の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Journal](https://docs.kernel.org/filesystems/ext4/journal.html)
- [SQLite Atomic Commit](https://sqlite.org/atomiccommit.html)
