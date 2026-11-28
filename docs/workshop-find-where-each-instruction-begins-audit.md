# 短い命令と長い命令の境目を見つける

CS2023 の AR-Assembly を扱う。固定長と複数の長さを持つ命令の読み進め方を区別する。命令に書く場所の数や、あらかじめ決まった場所を使うときの制約を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令の長さと位置 | 直接 | Clang 23.1.5でRV32ICの4命令を組み立て、llvm-objdumpで4/2/4/2バイト、位置0/4/6/10、総数12を照合。 |
| 明示するアドレス・オペランド | 代替 | JVMの0番地形式、累算器の模式例、2レジスタとRV32Iの3レジスタによる入力元・更新先を比較。 |

C拡張を含む短い命令列と0〜3オペランドを用いた例。全ISA、コード密度や実行時間の一般比較、自由に命令を設計する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V C Extension](https://docs.riscv.org/reference/isa/unpriv/c-st-ext.html)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [JVM Instruction Set iadd](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-6.html#jvms-6.5.iadd)
