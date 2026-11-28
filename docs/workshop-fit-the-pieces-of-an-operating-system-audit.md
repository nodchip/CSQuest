# 工房の基本ソフトを、保守できるように組む

CS2023 の OS-Principles を扱う。設計方式は同時に使われる場合がある。モジュールとして構築した部品でも一つのカーネル空間で動く場合や、特定用途用にライブラリを組んで配布する方式を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 配置と境界 | 代替 | 五方式の設計意図を比較し、381番での一体型と分離型の2回と8回の境界通過を照合する。 |
| 故障と保守 | 代替 | 障害が止まる範囲、入れ替えや再開に必要な条件、変更される機能と依存を固定ケースで判断する。 |

回数は固定模型のモードの通過数で、性能や実際の全カーネルの比較ではない。各アーキテクチャの実際のセキュリティや保守能力、任意の設計や自由記述を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Dijkstra The Structure of the THE Multiprogramming System](https://dl.acm.org/doi/10.1145/363095.363143)
- [seL4 Frequently Asked Questions](https://docs.sel4.systems/projects/sel4/frequently-asked-questions)
- [Unikernels Library Operating Systems for the Cloud](https://anil.recoil.org/papers/2013-asplos-mirage.pdf)
- [Linux Kernel Modules](https://docs.kernel.org/kbuild/modules.html)
