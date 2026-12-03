# 隣の工房の台に合う部品を届けよう

CS2023 の FPL-Translation を扱う。

## 検証の根拠

対象環境、部品と巻物を模型で比較し、32ビットの算術を計算する。旧実装のClangとPythonの検証を参照する。Linux実機、任意のコンパイルや翻訳の実装は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Cross Compilation](https://clang.llvm.org/docs/CrossCompilation.html)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
- [Python Numeric Types](https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex)
