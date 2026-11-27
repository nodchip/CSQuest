# 準備の札が届いてから中身を受け取る

CS2023 の FPL-Parallel を扱う。二つのスレッドで可能な逐次一貫の全体順を求め、通常の競合と原子操作を区別する。release/acquire の受渡しと、二つの対象の機械命令を実際に照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 逐次一貫のモデル | 六通りの全体順を全列挙し、読みの組は0/1、1/0、1/1のみ | 二つのスレッドの順を保つ固定評価 |
| 通常と原子操作 | データ競合で保証を失う場合を区別。Rustで release/acquire からペイロード32件を検証 | C のメモリモデル、実際の Rust のスレッド |
| コード生成 | 同じ C の atomic builtin を Clang で AArch64 の stlr/ldar/str と x86-64 の movl へ出力 | 固定の -O2 のアセンブリを確認 |

逐次一貫の全順序は固定例、release/acquire の手渡しは対応するフラグ値を読んだ場合を扱う。実機で relaxed の結果が出る頻度、任意のコンパイラーの証明、コードの自由記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GCC atomic builtins](https://gcc.gnu.org/onlinedocs/gcc/_005f_005fatomic-Builtins.html)
- [Rust Ordering](https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html)
- [C11 N1570 §5.1.2.4](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
