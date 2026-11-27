# 二つの作業場で灯りの強さを計算する

CS2023 の FPL-Parallel を扱う。二つの実スレッドに二乗の仕事を割り振り、合流の後に合計する。forall に相当する独立な変換、二要素ずつへの展開、集約の順を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 始めて合流 | 30と174の計算を別々に始め、両方の結果がそろえば204 | Rust scoped threads と join。DPJ の cobegin と終了を固定表で比較 |
| データ並列と展開 | 二乗を二つの範囲で処理。二要素ずつの処理でも8個204、7個140、空0 | Rust の変換と部分集約、固定の展開 |
| 合成する順 | 二つの和204、引く結果は-144と144 | 整数の演算を固定の二順で検査 |

8個・7個・空の整数の例。実際の DPJ 処理系、任意の forall の実装・一般の数値誤差・記号演算や並列実行時間は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Deterministic Parallel Java specification](https://dpj.cs.illinois.edu/DPJ/Download_files/DPJSpecification.html)
- [Rust scoped threads](https://doc.rust-lang.org/std/thread/fn.scope.html)
