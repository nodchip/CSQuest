# 見張りの決まりを風よけに伝えよう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 条件式の対応 | 19・20で二種類の同値条件と、境界を誤った条件を比較する。 |
| 二つの経路 | 19は控え4を読み5へ、20は控え2を読む計算を試す。 |
| 比較と書込み | 温度、分岐、設定の読取り、出力を個別に進め、書込みを先に行えないことを確認する。 |
| 入出力先 | 模擬変数、メモリマップドI/O、専用操作の違いを有限の模型で試す。 |

既存の Clang 23.1.5 による RV32I の機械語を参照し、WindowsでCの比較を実行して19→5・20→2を再確認した。実機I/Oのタイミング・順序、任意の装置設定や自由なコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I Load/Store and Control Transfer](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [LLVM Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
