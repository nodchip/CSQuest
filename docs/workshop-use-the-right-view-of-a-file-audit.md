# 長い台帳の必要な頁だけ開こう

CS2023 の OS-Advanced-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 節の始まり | 節の途中を選ぶと拒否し、境からなら四つの印を読む。Windows で mmap の開始位置1は拒否され、割り当て単位65536の位置から読めることを再確認。 |
| 写しと原本 | 私有の表示で二つの印を直し、共有で開いて書き戻す。Windows で私有側AXYDと原本ABCDのまま、共有のflush後の原本AXYDを照合した。 |
| 今の状態と作業中の記録 | 稼働中の仕事、道具、仮置き場で読めるものを比べる。 |
| 次回まで残す | 仮置き場と蔵に控えを置く場合で、次に開いた時の違いを比べる。 |

日本語の印と節の長さは模型。電源断後の永続性、実際のLinuxの特殊な領域の管理、任意のプログラム作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python mmap](https://docs.python.org/3/library/mmap.html)
- [Windows FlushViewOfFile](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-flushviewoffile)
- [Linux procfs](https://docs.kernel.org/filesystems/proc.html)
- [Linux sysfs](https://docs.kernel.org/filesystems/sysfs.html)
- [Linux tmpfs](https://docs.kernel.org/filesystems/tmpfs.html)
