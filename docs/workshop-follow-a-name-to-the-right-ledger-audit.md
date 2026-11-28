# たくさんの名前から、必要な台帳を探す

CS2023 の OS-Files を扱う。名前の範囲をディレクトリごとに分け、決められた識別番号と本文の場所へたどる。項目数や更新の頻度に応じて、一覧や索引を使う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 名前から識別番号へ | 直接 | 既存模型で北・南・共有を参照して31、32、33、33、見つからないを照合する。 |
| 一覧と索引 | 直接 | 32件の名前から同じ対象を順に調べて30回、名前順の二分探索で4回と照合する。 |
| 実装と更新 | 代替 | Linux ext4のハッシュ索引を資料で確認し、名前、識別番号、本文の位置、古い控えの更新を選ぶ。 |

名前32件は比較回数の模型で、ディスクの読取り回数や実性能は測っていない。ext4の実ディスク解析や任意のファイルシステムの設定と実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Directory Entries](https://docs.kernel.org/filesystems/ext4/directory.html)
- [Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html)
