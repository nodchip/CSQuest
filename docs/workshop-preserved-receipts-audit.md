# 運んでいる間も、全部の記録を保つ

CS2023 の FPL-Formalism を扱う。事前条件、反復不変条件、事後条件、停止の根拠を順に調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 初期化と保存 | 残りと運んだ数の合計は総数。1を移しても同じ | 整数の制約で、初期化と保存の反例が無いことをZ3で確認 |
| 終了 | 残り0を用いて、すべて運んだことを示す | 小入力の実行と、Z3の終了条件 |
| 停止と反例 | 毎回減る残りは0以上。誤って2増やす更新は不変条件を壊す | Z3の4つの反例の不成立と、誤更新の反例の成立 |

非負整数で一個ずつ運ぶ固定の反復。一般の不変条件の推論、任意のループの停止、自由な証明の記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Hoare Logic](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html)
- [Z3 Guide](https://microsoft.github.io/z3guide/)
