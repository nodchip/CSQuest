# 工房の門で待つ旅人に順番を回す

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

定員を確認する札の有無を変え、二人同時に入れる反例と二人目が止まる場合を観察する。南が通るたび北が待ち続ける順を実行し、到着順に切り替えて北が通れることを確かめる。有限回の操作による反復の模型であり、任意の公平性の証明や時相論理の記述は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| TLA+ と TLC で照合 | 代替 | 門を空、A、Bで表した3状態。弱い公平性の模型でAが繰り返し入る性質（[]<> A in inside）が破れる反例を取得し、強い公平性の模型では同じ性質と一人以下の不変条件を満たすことを確認した。 |

小さな停止なしの門の有限模型。任意のプログラム、時相論理の自由な記述、公平性の実装、複数資源の終了と一般の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+ TLC 公式配布](https://github.com/tlaplus/tlaplus/releases/tag/v1.8.0)
- [TLA+ Foundations](https://lamport.azurewebsites.net/tla/book.html)
