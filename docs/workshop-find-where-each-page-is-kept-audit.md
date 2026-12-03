# 同じ番号の台帳を別々の棚にしまう

CS2023 の OS-Memory を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 置き場所 | 256区画ずつの棚で、案内番号を帳面の番号とその中の位置に分ける。東の291は棚3の803、302は814。西の291は棚5の1315を指す。 |
| 同じ番号で書く | 既存のページ模型で、別の枠なら西0・東7、同じ枠なら西7・東3と読み取る。 |
| 二枚目の許し | 初めは両方に書ける。二枚目だけを読取りに変更し、一枚目には引き続き書けること、二枚目は読めても書けないことを確かめる。 |
| 二つの控え | 置き場所を引く控えと中身を読む控えを別々に調べる。変換だけを再利用するときも中身を棚から取る。未配置と書き込み拒否も確認する。 |

Windowsでの比較は自分のプロセス内に確保した仮想ページの保護。物理枠の実測、カーネルのページ表やキャッシュの中身、実機の保護機構の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Windows Virtual Address Space](https://learn.microsoft.com/en-us/windows/win32/memory/virtual-address-space)
- [Windows VirtualProtect](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualprotect)
- [Linux Page Tables](https://docs.kernel.org/mm/page_tables.html)
