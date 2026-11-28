# 工房の入口を通して台帳を読み、元の仕事へ戻る

CS2023 の OS-Principles を扱う。OSに入る仕組みは、どの作業が実行されるかを決める仕組みと役割が異なる。許可を確認する境界は維持しながら、処理をまとめて通過の回数を減らせる場合がある。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ABIと処理の流れ | 代替 | 教育用xv6 RISC-Vのレジスタ、同期的なECALL、割込み、処理結果を資料から区別。 |
| 保護と呼出し回数 | 代替 | 許可の範囲を変えずに読み出しをまとめる選択。実際に別の仕事へ移る場合と同じ仕事へ戻る場合を区別。 |

レジスタの割当ては資料で確認したxv6の例。すべてのOS・CPUのABIや、実際の性能、OSカーネルの実装や検証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [xv6 user syscall stubs](https://github.com/mit-pdos/xv6-riscv/blob/riscv/user/usys.pl)
- [xv6 syscall dispatcher](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/syscall.c)
- [xv6 trap handler](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/trap.c)
- [Linux entry and exit](https://docs.kernel.org/core-api/entry.html)
