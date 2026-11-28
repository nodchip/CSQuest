# 違う場所の書庫に、一つの入口から通う

CS2023 の OS-Advanced-Files を扱う。領域を決めて記録を管理することと、接続した名前から使えるようにすることは別の操作。共通の窓口は装置やファイルシステムの違いを扱うが、対象によって使える操作は変わる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Windowsの開いた参照 | 直接 | 一時ファイル、同じ実験内のパイプ、NULでGetFileTypeの1・3・2、ABの読取り、CDの転送、2バイトの受付を照合。 |
| 接続する種類と共通化 | 代替 | 装置の領域、ローカル・遠隔・バインド・一時領域、開いている参照と書込みを確認する操作を選ぶ。 |

Windowsの実験はファイル・パイプ・文字装置のAPIの違いを確認した。Linuxの種類は資料と模型による。パーティションの作成、マウントの実操作やドライバー実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html)
- [Linux tmpfs](https://docs.kernel.org/filesystems/tmpfs.html)
- [Windows GetFileType](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getfiletype)
- [Windows Volume Mount Points](https://learn.microsoft.com/en-us/windows/win32/fileio/volume-mount-points)
