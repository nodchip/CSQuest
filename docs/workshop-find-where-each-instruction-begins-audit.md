# 長さの違う札を端から読もう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 命令長 | 二つの長さの加算命令を読む。C拡張のない台で圧縮命令は読めない。 |
| 混在 | 実際のバイト列の下位ビットから今回扱う命令長を切り替え、0・4・6・10の先頭と命令の途中を区別する。 |
| オペランドの数 | 既定のスタック、累算器、指定された二・三レジスタで、同じ入力から変わる皿を比べる。 |
| 長さの制約 | 全部32ビットの16バイトと、圧縮可能な二枚を選んだ12バイトを比較する。 |

Clang と llvm-objdump で RV32IC の4・2・4・2バイトと位置0・4・6・10を再確認した。JVM仕様の例も参照した。選んだ命令だけを読む模型で、すべてのISAや実機での処理速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V C Extension](https://docs.riscv.org/reference/isa/unpriv/c-st-ext.html)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [JVM Instruction Set iadd](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-6.html#jvms-6.5.iadd)
