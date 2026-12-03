# 帰り札を残して二人に仕事を頼もう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 呼出しと帰還 | 呼出し位置12、行き先28、帰還先16が別であることを計算する。 |
| スタックの領域 | 退避せずに入れ子を呼んだ例と、16バイトを確保し、退避・呼出し・復元・解放の順を守った例を比較する。 |
| 二段の呼出し | 外側と内側の計算を実行し、初期値6から10、帰還先256、スタックポインター256を確認する。 |
| 規約 | 引数と答えを同じ皿で受け渡す場合と、別の皿へ置いたり古い数に戻したりした場合を比べる。 |

既存のClangとtinyRVで検証したRV32Iの有限な二段の呼出しを使う。二段の計算結果10は、ネイティブCでも再確認した。再帰・例外、任意のABI、自由なコードは扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I Control Transfer](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [RISC-V ELF psABI](https://riscv-non-isa.github.io/riscv-elf-psabi-doc/)
- [tinyRV](https://pypi.org/project/tinyrv/0.1.0/)
