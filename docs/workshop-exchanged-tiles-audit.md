# 同じ数の盆を二つの台で読もう

CS2023 の FPL-Run-Time を扱う。

## 検証の根拠

盆の形から数の集計・記憶位置を計算し、DataViewのバイト順を切り替える。実言語の呼出し規約や任意のプロセス間連携は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python ctypes](https://docs.python.org/3/library/ctypes.html)
- [Python struct Byte Order, Size, and Alignment](https://docs.python.org/3/library/struct.html#byte-order-size-and-alignment)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
