# 別の蔵に台帳の写しを残そう

CS2023 の OS-Advanced-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 配置と装置 | 同じ四頁で配置を変え、既存模型で7・26刻と4・4刻を比べる。 |
| 名前・位置・版 | 名札から台帳の印を調べ、印から頁の場所を探し、今の版と前の版を取り出す。 |
| バックアップ | 四つのときに写しを作り、現在の数を八つへ直す。Windows の SQLite でも元8・控え4・integrity_checkのokを再確認した。 |
| 置き場所の故障 | 古い版を使って戻せる場合と、同じ蔵が使えず戻せない場合を比べ、別の蔵では読めることを確かめる。 |

実験は SQLite の別ファイル。媒体の故障と復旧、実際のスナップショット、実機の性能や永続性は模型の範囲を超える。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Extent Tree](https://docs.kernel.org/filesystems/ext4/dynamic.html)
- [Btrfs Subvolume and Snapshot](https://btrfs.readthedocs.io/en/latest/btrfs-subvolume.html)
- [SQLite Online Backup API](https://www.sqlite.org/backup.html)
