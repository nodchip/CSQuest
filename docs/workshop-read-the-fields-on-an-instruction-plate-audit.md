# 札に刻む印で作業皿を動かそう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| R形式 | 目的・入力レジスタを変更し、エンコードされた語から実際に欄を取り出して更新先を調べる。 |
| I形式 | 12ビット即値の符号を拡張し、同じ−4で算術と棚の読取りを比較する。 |
| S形式 | 即値を上下に分けた命令を読み、112と108の番地に書く違いを調べる。 |
| 記号と符号化 | 欄外の覚えを替えても語が同じで、異なる読取り規則で解釈が決まることを確認する。 |

対象の命令に対し、Clang と llvm-objdump でレジスタを替えた add と書き込む先を替えた sw を含めて符号を再確認した。その他の全命令とISA、アセンブラの実装や任意のソースの復元を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V Instruction Listings](https://docs.riscv.org/reference/isa/unpriv/rv-32-64g.html)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [LLVM llvm-objdump](https://llvm.org/docs/CommandGuide/llvm-objdump.html)
