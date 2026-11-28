# 門を安全に使え、待つ人が進める条件を確かめられました

CS2023 の PDC-Evaluation を扱う。常に人数を守る性質と、繰り返し機会がある人が進む性質を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| TLA+ と TLC で照合 | 代替 | 門を空、A、Bで表した3状態。弱い公平性の模型でAが繰り返し入る性質（[]<> A in inside）が破れる反例を取得し、強い公平性の模型では同じ性質と一人以下の不変条件を満たすことを確認した。 |

小さな停止なしの門の有限模型。任意のプログラム、時相論理の自由な記述、公平性の実装、複数資源の終了と一般の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+ TLC 公式配布](https://github.com/tlaplus/tlaplus/releases/tag/v1.8.0)
- [TLA+ Foundations](https://lamport.azurewebsites.net/tla/book.html)
