# 柵の向こうの台帳の写しを頼む

CS2023 の OS-Principles を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 台帳を読む三つの経路 | 手元の控え、柵越し、正式な窓口を試す。手元の控えは窓口を通らず、柵越しでは読めず、窓口では番が許しを調べる。 |
| 写しを頼む札 | 台帳、届け先、最大行数を指定し、実際の行数と返事を確かめる。許しのある3行分から1行・4行を頼み、1行・3行が返る。別の係への届け先と許可のない台帳は別の理由で拒まれる。 |
| 待ちと交代 | 窓口を通ってもすぐ写せれば仕分けに戻る。貸出中は荷造りが進み、返却の知らせのあとで仕分けを再開できる。時計が鳴ったときは窓口を通らずに交代できる。 |
| 六行の写し | 一行ずつでは往復6回、三行ずつでは往復2回。どちらも受付ごとに許可を確かめ、許しがなければ一行も写さない。 |

行数は模型の単位。xv6のレジスタ、読み取り要求、戻り値は解説に掲載する。OSカーネルの実装、任意のABI、実機の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [xv6 user syscall stubs](https://github.com/mit-pdos/xv6-riscv/blob/riscv/user/usys.pl)
- [xv6 syscall dispatcher](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/syscall.c)
- [xv6 read](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/sysfile.c)
- [xv6 trap handler](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/trap.c)
- [Linux entry and exit](https://docs.kernel.org/core-api/entry.html)
