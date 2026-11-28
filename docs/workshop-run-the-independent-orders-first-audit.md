# 待たずに始められる仕事を見つける

CS2023 の AR-Organization を扱う。前の結果を本当に待つ命令と、独立して進められる命令を調べる。内部で計算を並べ替えても、プログラムに見える結果を保つ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 依存と実行モデル | 直接 | llvm-mca 23系のx86_64 Skylakeモデルで同一命令数・種類を100回（400命令）推定。1系統803刻/IPC0.50、2系統404刻/IPC0.99、理論RThroughput双方2.0。 |
| 値と名前、確定の判断 | 代替 | 固定の依存表を読み、独立した作業と、リネームしても残る真の依存、結果を確定する順を選ぶ。 |

モデルの短い整数命令列で測った推定。実機速度、分岐予測やキャッシュ、物理レジスタの個数の一般化、自由なスケジュール設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Instruction-Level Parallelism](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c21/c21s1/)
- [LLVM llvm-mca](https://llvm.org/docs/CommandGuide/llvm-mca.html)
