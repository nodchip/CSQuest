# 見回りと配達に合う決まりを見つけよう

CS2023 の FPL-Logic を扱う。

## 検証の根拠

通行証と灯りの条件を同じ選別に渡す。既存の有限領域の伝播で候補を減らし、合計と大小に合う組を列挙する。既存の配達模型で届け先の手本と新しい例を照合し、最後は条件を組み合わせて配達結果を確かめる。汎用の制約ソルバーや新しい述語の記述、未観測の例に対する一般化能力は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog call/N](https://www.swi-prolog.org/pldoc/man?predicate=call/2)
- [SWI-Prolog CLP(FD)](https://www.swi-prolog.org/man/clpfd.html)
- [Oxford Inductive Logic Programming](https://www.cs.ox.ac.uk/files/232/ox_working_papers2.pdf)
