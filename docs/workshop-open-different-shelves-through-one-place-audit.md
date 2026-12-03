# 一つの扉から別の書庫へ通そう

CS2023 の OS-Advanced-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 範囲と名札 | 範囲を取り置きし、名前を付けられる棚を整え、扉から通れるようにする。 |
| 扉の先 | ローカル、遠隔、同じ書庫への別の道、一時領域を切り替えて読む。 |
| 三つの入口 | Windows で GetFileType の通常ファイル1、パイプ3、NUL2を再確認。読取り、転送、保存せず受け取る結果を模型で示す。 |
| 道を外す | 使用中の本、書きかけの記録を順に片づける。まだ使っている場合は理由を返して止める。 |

名前空間と取り外しは模型。パーティションやマウントの実機設定、ドライバー実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html)
- [Linux tmpfs](https://docs.kernel.org/filesystems/tmpfs.html)
- [Windows GetFileType](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-getfiletype)
- [Windows Volume Mount Points](https://learn.microsoft.com/en-us/windows/win32/fileio/volume-mount-points)
