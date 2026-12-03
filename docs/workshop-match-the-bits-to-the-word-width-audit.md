# 離れた工房へ数の札を届けよう

CS2023 の AR-Representation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 枠と模様 | 1、2、4枠を選んで8、16、32ビットと、2の各ビット数乗の値を比較する。 |
| 読み方 | DataView に固定の四バイトを渡し、二通りのバイト順と2・4バイト幅を実際に比較する。 |
| 台と札 | 4バイトのレジスタ幅と、64ビットの二つの台の long の幅の違いを調べる。 |
| 受渡し | 2バイトへの短縮、逆のバイト順、合意どおりの4バイトとリトルエンディアンを比べる。 |

Clang 23.1.5 の riscv32-unknown-elf、riscv64-unknown-elf、x86_64-w64-windows-gnuの定義値と RISC-V のレジスタ幅を参照し、三つのターゲットの型幅を再確認した。三種の代表例であり、すべてのABI、未整列アクセス、自由なプロトコル設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [RISC-V RV64I](https://docs.riscv.org/reference/isa/unpriv/rv64.html)
- [LLVM Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
