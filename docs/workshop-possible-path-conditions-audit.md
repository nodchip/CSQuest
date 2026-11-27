# 通った道の条件から、手本の入力を探す

CS2023 の FPL-Formalism を扱う。二経路を記号でたどり、入力・経路・出力を満たす解と不成立の制約を区別し、見つけた入力を実行する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 経路 | n≥3ならn−3、n<3ならn+2 | 整数の範囲と式を分ける |
| 制約 | 3以上で負は不成立、3未満で4は入力2、3未満で6超は不成立 | Microsoft Z3に三つの制約を渡して実行 |
| 実行 | 入力2→4、境目3→0、上限8→5 | ゲーム内の有限入力の評価器と照合 |

入力0〜8の固定例。ゲーム内では列挙で独立に確認する。実処理系の一般の探索、未定義動作、任意の制約の記述や自動検証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Z3 Guide](https://microsoft.github.io/z3guide/)
- [Software Foundations, Smallstep](https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html)
