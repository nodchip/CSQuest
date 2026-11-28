# 変えることになった台帳の一枚だけを写す

CS2023 の OS-Memory を扱う。仮想記憶を支える保護と変換の機構は、コピーを後回しにして不要な複製を取り除き、仮想機械と実機の記憶を効率よく結びつける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 書込みと元のファイルの比較 | 直接 | WindowsのPython mmapでACCESS_COPYの変更後は私有表示XYCD・読取り表示と元ABCD。ACCESS_WRITEで書き戻すと元UVCDを確認。 |
| ページ保護と仮想化 | 代替 | 書込み時の複製の既存模型で値を追い、ゲストと実機の番地変換、CPUの支援、大きいページを選ぶ。 |

ファイルの実験はアプリから観察した値の比較。実機のコピー回数、TLBや二段階変換の実装・性能、任意の機種を自由記述で説明する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Win32 MapViewOfFile](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-mapviewoffile)
- [Python mmap](https://docs.python.org/3/library/mmap.html)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Linux Transparent Hugepage Support](https://docs.kernel.org/admin-guide/mm/transhuge.html)
