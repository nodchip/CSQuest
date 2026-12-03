# 書き直す頁だけ写そう

CS2023 の OS-Memory を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 開く、書く、写す | 一枚を共有する状態、書込みを止める保護、写した後の東7・西9を順に記す。既存のコピーオンライト模型を使用。 |
| 原本と写し | 二方式で西が品数を直した結果を記す。Windows の Python mmap で私有表示の変更は元に戻らず、共有書込みを保存すると元も変わることを確認済み。 |
| 二枚の案内 | 同じ入口から、部屋の案内と建物の案内を順に引く。部屋を替えると同じ部屋内の番号から別の実棚に着く。 |
| 紙幅 | 升目一つの変更と読み取りのみを、幅が違う紙で比べる。変換一件あたりの範囲とコピー量を表示する。 |

案内と紙幅は二段階変換、大きなページ、コピー費用の関係を確かめる模型。実機での性能や CPU 内部、紙幅に相当するページの分割は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Win32 MapViewOfFile](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-mapviewoffile)
- [Python mmap](https://docs.python.org/3/library/mmap.html)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Linux Transparent Hugepage Support](https://docs.kernel.org/admin-guide/mm/transhuge.html)
