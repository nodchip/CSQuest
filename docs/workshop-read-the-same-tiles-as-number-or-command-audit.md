# 同じ石板を、数と命令に読み分ける

CS2023 の AR-Representation を扱う。命令と数をビット列で表せることを、実際の機械語とその数値から確認する。計算機は読み取りの場所や規則を使って意味を決める。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| プログラム内蔵方式への変化 | 代替 | Manchester Babyの実例から命令の記憶と読み取りを比較し、PC・デコーダー・演算・記憶のつながりを選ぶ。 |
| 同じビット列を解釈 | 実証付き代替 | Clang 23.1.5でRV32Iの3命令を組み立て、llvm-objdumpで93 02 D0 00等のバイト列を逆アセンブル。32ビット整数の読みを別に確認。ゲームで命令の作用を固定選択する。 |

逆アセンブルと固定の命令列を確認した。実RISC-Vでの実行、アーキテクチャ史全体、異なるメモリ構成の一般化、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Computer History Museum Stored-Program Computer](https://www.computerhistory.org/revolution/birth-of-the-computer/4/87)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [LLVM llvm-objdump](https://llvm.org/docs/CommandGuide/llvm-objdump.html)
