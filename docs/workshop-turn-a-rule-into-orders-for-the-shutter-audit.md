# 温度で決めた手順を、計算台の命令にする

CS2023 の AR-Assembly を扱う。高水準の条件文を、値を読む・計算する・次に進む場所を変える・書く命令に対応させる。実際のI/O先は装置ごとの取り決めを使う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 高水準の条件と機械語 | 直接 | Clang23.1.5 -O1をRV32I向けに使用。lw=00052503、bltu=00A76A63、格納=00A5A023などの位置をllvm-objdumpで読む。Windowsのネイティブ実行で境界19→5、20→2を照合。 |
| 入出力の設計 | 代替 | 模擬変数への読み書きと、メモリマップドI/O・I/O専用命令の違い、装置の仕様を選択。 |

Clangが生成した一例。実RISC-Vでの実行や装置I/O、入出力の順序の厳密な保証、任意の高水準の構造や自由なコード記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I Load/Store and Control Transfer](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [LLVM Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
