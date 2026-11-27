# 二つの言語で同じ数の箱を受け渡す

CS2023 の FPL-Run-Time を扱う。実際にPythonからCの配列関数を呼び、型・行数・アドレス間隔を確かめ、2バイト値を異なる順で読み比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 言語間の呼出し | Windows x86-64でPython ctypesからCのDLLへ行ポインタとsize_tを渡し、uint32_tの合計6と21を確認 | Python ctypes、WG14 N1570、固定のC/Python実行 |
| 行と列 | 要素の幅2、行幅6、2行目の中ほどの位置8で値5。生のバイトも照合 | C11配列の位置、実際のctypesの行と長さ |
| バイト順と伝送 | 4660は12 34または34 12で表す。別のプロセスには位置でなくデータと約束を送る | Python struct、固定の符号なし16ビット |

Windows x86-64で一つのC呼出規約と固定の配列の読み取りを扱う。別ABIの複合型、所有権・並行書換え、任意のFFI実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python ctypes](https://docs.python.org/3/library/ctypes.html)
- [Python struct Byte Order, Size, and Alignment](https://docs.python.org/3/library/struct.html#byte-order-size-and-alignment)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
