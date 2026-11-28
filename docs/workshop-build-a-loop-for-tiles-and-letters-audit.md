# 配列と文字列の終わりまで、命令を組む

CS2023 の AR-Assembly を扱う。配列の要素幅と処理する件数、文字列の終端と記憶の範囲を使い分け、組み立てた機械語の結果を違う入力で確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令を組んで動かす | 実証付き代替 | ClangのRV32I機械語をtinyRV 0.1.0で実行。配列の件数3/2/0で14/7/0、5例の文字列で4/0/1/−1/−1。ゲーム内では命令の役割と順序を固定選択する。 |

固定のRV32Iの短い命令列で、自由なアセンブリ記述能力は評価しない。配列加算の桁あふれ、任意のメモリ、Unicode文字数、実機やOSでの実行はここでは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [tinyRV 0.1.0](https://pypi.org/project/tinyrv/0.1.0/)
- [RFC 3629 UTF-8](https://www.rfc-editor.org/rfc/rfc3629)
