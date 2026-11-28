# 散らばった棚に、台帳のページを置く

CS2023 の OS-Files を扱う。ファイルの名前を解決する構造と、保存した区画の場所を探す構造をそれぞれ設計する。連続した範囲、連結表、索引にはアクセスと管理の異なる費用がある。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 散らばる空きと連結 | 直接 | 既存の配置模型で並んだ3区画がないことを照合し、FAT模型でAの0、2、4、5と、Bを削除してCへ1、3を渡す例を照合。 |
| 記録の名前と置き方 | 代替 | 名前の一覧と階層、実体の番号、連結と索引とエクステントを使う状況を比較する。 |

有限の区画と割当表で、競合、電源断、実際のFATやext4の読み書き、一般のファイルシステム設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP File System Implementation](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf)
- [Linux ext4 on-disk structures](https://docs.kernel.org/filesystems/ext4/ondisk/index.html)
