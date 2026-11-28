# 読む場所と残したい時間に合わせ、台帳の見え方を選ぶ

CS2023 の OS-Advanced-Files を扱う。ファイルの対応づけ、動作中の状態を表示するファイル、一時的な保存、永続的な保存は用途が異なる。必要な範囲と期間、その後に何を確認するかを決める。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ファイルの途中の対応づけ | 直接 | WindowsのPythonでオフセット65536からABCDを読み、共有で更新とflushをしてAXYDを確認。オフセット1はOSError。 |
| 用途に合うファイルシステム | 代替 | Linuxのprocfs、sysfs、tmpfs、永続的な保存の仕様を確認し、調べる情報と保存期間から選ぶ。 |

Windowsで確認したのはファイルを読み直せる状態で、電源断後の永続性は評価していない。Linuxの特殊な領域は資料の比較。任意のプログラム作成と運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python mmap](https://docs.python.org/3/library/mmap.html)
- [Windows FlushViewOfFile](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-flushviewoffile)
- [Linux procfs](https://docs.kernel.org/filesystems/proc.html)
- [Linux sysfs](https://docs.kernel.org/filesystems/sysfs.html)
- [Linux tmpfs](https://docs.kernel.org/filesystems/tmpfs.html)
