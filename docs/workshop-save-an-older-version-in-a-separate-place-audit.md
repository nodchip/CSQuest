# 新しい記録と、以前の台帳を取り戻せる写しを残す

CS2023 の OS-Advanced-Files を扱う。名前で探す情報、内容の位置、以前の版を持つ構造を分ける。装置による費用と、必要な保護に応じて配置、スナップショット、バックアップを選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 装置による配置の違い | 直接 | 既存の四ページの模型で、ディスクは7対26刻、移動費用なしは4対4刻を照合。 |
| SQLiteの別ファイルへのバックアップ | 直接 | SQLiteのbackup APIで現在値4を別に保存し、現在値を8に変えた後、元8・写し4・integrity_checkでokをWindowsで確認。 |
| 名前、版と障害 | 代替 | 索引、エクステント、Btrfsの書込み時複製、別の保存先の用途と限界を選ぶ。 |

装置の時間は模型。SQLiteで確認したのは一つのデータベースの別ファイルへのバックアップで、別装置の故障や実Btrfsのスナップショットは再現していない。一般のファイルシステムを自由に設計する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Extent Tree](https://docs.kernel.org/filesystems/ext4/dynamic.html)
- [Btrfs Subvolume and Snapshot](https://btrfs.readthedocs.io/en/latest/btrfs-subvolume.html)
- [SQLite Online Backup API](https://www.sqlite.org/backup.html)
