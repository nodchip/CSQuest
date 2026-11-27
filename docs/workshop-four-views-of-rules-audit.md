# 同じ仕掛けを四つの見方で調べる

CS2023 の FPL-Formalism を扱う。同じ固定の輪の操作を四つの視点で調べ、途中の状態、入出力、条件、許される操作を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 操作的意味 | 1 → 2 → 0と状態を追う | 既存の有限状態の評価器を再利用 |
| 表示的意味 | 合成関数の結果2、0、2、0 | 二つの関数の合成を独立に計算 |
| 公理的意味 | 最後が0になる初期値1と3 | 全4状態の検査で最弱事前条件を求める |
| 型による見方 | 印と知らせを分ける | 型の判断の小さな模型 |

4状態の固定の仕掛け。型の規則と意味の完全な体系、停止しない処理を含む表示、任意の証明・自由な議論は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Hoare Logic](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html)
- [Software Foundations, Smallstep](https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html)
