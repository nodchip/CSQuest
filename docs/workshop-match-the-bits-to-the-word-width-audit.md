# 計算台ごとに、値を置く幅を調べる

CS2023 の AR-Representation を扱う。ビット、バイト、レジスタ、整数型の幅を分ける。機械の呼び方を共有形式に持ち込まず、受け渡すバイト数と順序を指定する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ビット・バイト・値の幅 | 直接 | DataViewで 78 56 34 12 を2種類に読み、0x12345678・0x78563412と照合。選択で何ビット・何バイトか判断。 |
| レジスタ幅とデータ型 | 代替 | Clang 23.1.5のriscv32-unknown-elf、riscv64-unknown-elf、x86_64-w64-windows-gnuの定義値とRISC-Vのレジスタ幅を比較。 |

8ビットを1バイトとする3種の設定を比較。すべてのABIやワードの用法、未整列アクセス、実機やネットワークの全種類、自由なプロトコル設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [RISC-V RV64I](https://docs.riscv.org/reference/isa/unpriv/rv64.html)
- [LLVM Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
