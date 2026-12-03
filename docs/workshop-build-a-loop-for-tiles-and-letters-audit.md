# 数の札と知らせを最後まで読もう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 配列ループ | 空の配列で先に読もうとする手順、一バイトだけ進んで位置が不正になる手順、件数と幅を守る手順を比較する。 |
| 件数 | 三、二、零件でそれぞれ14、7、0になり、余分な読取りをしないことを確かめる。 |
| 文字列 | 1バイトずつ終端を調べ、終端が中にある場合とない場合を検証する。 |
| 読む幅 | lw と lbu の符号と、指定した幅によって読める条件が違うことを試す。 |

ClangのRV32IとtinyRVの既存の検証例に基づく。配列三例と終端四例はネイティブCでも再検査した。任意のコード、桁あふれ、任意のメモリ、Unicode文字数、実機での実行は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [tinyRV 0.1.0](https://pypi.org/project/tinyrv/0.1.0/)
- [RFC 3629 UTF-8](https://www.rfc-editor.org/rfc/rfc3629)
