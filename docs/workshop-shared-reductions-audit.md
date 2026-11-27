# 二つの枝で同じ計算を一度だけ行う

CS2023 の FPL-Functional を扱う。二つの参照が同じ遅延の節を読むラムダ式を簡約し、更新前後、評価回数、保つ環境、未使用引数を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有と更新 | 値・名前・必要呼びの同じ式を実行し、1、2、1回の計算と未使用の結果を比較 | Launchbury Natural Semantics for Lazy Evaluation、固定のグラフ |
| サンクと環境 | 同じ式のseedを別の環境で覚え、結果10と14を得る。値を求めた節では値を再利用 | STG、固定の遅延の節 |
| 同じ式と共有 | 別々の節なら同じ式でも2回。一つの節の二つの参照なら1回 | 二つの模型の記録 |

固定の式を使い、共有のグラフを作る札と参照・置換を順に選んで例示を代替評価する。任意の高階関数や再帰の簡約、自由な機械の実装、計算量の一般証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Launchbury A Natural Semantics for Lazy Evaluation](https://doi.org/10.1145/158511.158618)
- [Peyton Jones STG Machine](https://www.microsoft.com/en-us/research/publication/implementing-lazy-functional-languages-on-stock-hardware-the-spineless-tagless-g-machine/)
