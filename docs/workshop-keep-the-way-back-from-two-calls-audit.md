# 二つの依頼を呼び出し、元の仕事へ戻る

CS2023 の AR-Assembly を扱う。呼ぶ番地と戻る番地を区別し、入れ子になった時は、保存した戻り先を正しい順で復元する。引数や結果の場所は呼出し規約で決める。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 入れ子の呼出しの検査 | 直接 | Clangで組み立てたRV32IをtinyRV 0.1.0で実行。PCは0/4/8/12/28/32/16/20/24の順、初期a0=6から10、帰還先0x100、sp=0x100へ復元。 |
| スタックの図からの分析 | 代替 | 有限の例の番地表で、外側の退避場所0xFCと内側の戻り先0x10、外側の戻り先0x100を特定。 |

RV32Iの二段の呼出しと固定の規約に限る。任意のスタック図、再帰・例外、汎用ABI比較、実機、自由なプログラム記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I Control Transfer](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [RISC-V ELF psABI](https://riscv-non-isa.github.io/riscv-elf-psabi-doc/)
- [tinyRV](https://pypi.org/project/tinyrv/0.1.0/)
