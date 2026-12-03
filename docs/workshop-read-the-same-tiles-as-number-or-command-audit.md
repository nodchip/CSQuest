# 同じ石札を二つの口で読もう

CS2023 の AR-Representation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 指図の置き方 | 配線を変える模型と、棚の札を取り替える模型で、同じ二通りの手順と結果を照合する。 |
| 石札の読み方 | 93 02 D0 00 を符号なし整数と RV32I の加算命令として実際に読み取る。 |
| 指図と書き付け | プレイヤーが指図を一つずつ進める。固定した 3 命令を使い、指図を読む位置0、4、8と、x5に13、x6に18、番地24に18を順に反映させる。 |
| 実行の許可 | 同じ石札を読める二つの棚で、数としての読取りと指図が使える範囲を比べる。 |

既存の実証では Clang 23.1.5 で三命令を組み立て、llvm-objdump で命令のバイト列と逆アセンブルを照合した。今回も RV32I 向けに組み立て、三つの語 00d00293、00528313、00652023 を確認した。ゲームでは有限の命令の機能だけを再現する。実RISC-Vでの実行、アーキテクチャ史全体、異なるメモリ構成の一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Computer History Museum Stored-Program Computer](https://www.computerhistory.org/revolution/birth-of-the-computer/4/87)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [LLVM llvm-objdump](https://llvm.org/docs/CommandGuide/llvm-objdump.html)
