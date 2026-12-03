# 目印と棚から正しい行き先を探そう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 基準の違い | 即値、レジスタ、データの基底、PCからの差を使って数と位置を計算する。 |
| 配列 | 基底128から添字3×4で140となる。三バイトだけ進んだ131は要素の先頭に合わない。 |
| 分岐 | 読み込んだ値0で現在の分岐先4+16へ移る場合と、7で配列を読んでから進む場合を比べる。 |
| 読取り条件 | 配列の幅と範囲、整列、許可によって返事が変わることを確認する。 |

既存のClang、llvm-objdump、tinyRVによる確認を参照する。固定した位置と範囲の防御的な模型で、実環境のアドレス例外や他のISAの規則、任意のプログラムは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [tinyRV](https://pypi.org/project/tinyrv/0.1.0/)
