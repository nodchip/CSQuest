# たくさんの名札から台帳を探そう

CS2023 の OS-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 書庫と名札 | 北と南の薬草、北・南・共有の地図を既存模型で開き、番号31・32・33と見つからない場合を比較する。 |
| 一覧の探し方 | 32件から、台帳29と台帳00を順次・二分探索で探し、見た名前の順と回数を記録する。 |
| 印と名札 | 同じ印になる二枚を照合し、印だけでは目当ての台帳を決められないことを確かめる。 |
| 名前と本文の場所 | 名前を変更し、古い控えが消えるのを確認する。本文を移しても、新しい名から同じ番号を通って届く。 |

探索モデルは名前の比較を扱う。ファイルを読む費用、実機でのキャッシュや ext4 の操作・実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Directory Entries](https://docs.kernel.org/filesystems/ext4/directory.html)
- [Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html)
