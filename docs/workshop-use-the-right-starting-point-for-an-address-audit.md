# 番地によって、数える出発点を変える

CS2023 の AR-Assembly を扱う。値の場所を見つける規則と、次の命令を見つける規則を分ける。配列では要素の幅を考慮し、読み出せる範囲と整列を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 基底とPC相対アドレス | 直接 | Clangとllvm-objdumpのRV32I、tinyRV 0.1.0で、基底128の負のオフセット124、添字3から140、一方で分岐のPC 4+16=20を検査。結果x5は29と0。 |
| アドレスの安全な読み | 代替 | 添字、バイト単位、読み出す幅、範囲内か、位置の整列を判断する。 |

固定のRV32I例とtinyRVの模擬実行。任意の方式、実機や仮想アドレスの例外、全てのデータ型の整列や任意の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
- [tinyRV](https://pypi.org/project/tinyrv/0.1.0/)
