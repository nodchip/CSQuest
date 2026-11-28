# 命令札の欄に、操作と値の場所を刻む

CS2023 の AR-Assembly を扱う。機械語を操作欄と引数欄に分け、同じ内容のアセンブリ表記に結びつける。形式によって同じ位置の欄の役割が変わることを確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 操作と引数の符号化 | 直接 | Clang・llvm-objdumpでRV32I add=007302B3、addi=FFC30293、lw=FFC32283、sw=00732623を照合。 |
| 記号と動作の対応 | 代替 | R・I・Sの欄の差、即値を使う場所、レジスタとメモリへの作用を選択で検査。 |

RV32Iの4命令に限る。すべての命令形式、別ISA、アセンブラの実装、任意のソースの再現や自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V Instruction Listings](https://docs.riscv.org/reference/isa/unpriv/rv-32-64g.html)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [LLVM llvm-objdump](https://llvm.org/docs/CommandGuide/llvm-objdump.html)
