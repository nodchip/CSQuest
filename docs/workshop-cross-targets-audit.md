# 別の工房にも届く形に巻物を直す

CS2023 の FPL-Translation を扱う。Windows上で異なるCPUとOS向けのCオブジェクトを実際に生成し、固定のC部分集合をPythonへ変えるソース間翻訳と比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| クロスコンパイル | Windows上のClangで target を変え、x86-64 COFFとAArch64 ELF64の形式および命令を確認 | Clang Cross Compilation、llvm-objdump |
| ソース間翻訳 | 符号なしの一引数と乗算を読む固定の変換器で、二つのPythonソースを作る | C11 N1570、実装の生成結果 |
| 変換後の値 | 生成した二つの関数をPythonで実行し、上限を含めた8例でCと同じ32ビットの値かを確認 | Python 数値型の仕様、生成したソースの実行 |

Cの符号なし32ビット一引数関数に限定する。Linux向けはオブジェクトの生成と逆アセンブルを確認し、Linux実機の実行は評価対象外。任意の言語仕様や自由なトランスパイラの実装も扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Cross Compilation](https://clang.llvm.org/docs/CrossCompilation.html)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
- [Python Numeric Types](https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex)
