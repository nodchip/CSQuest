# 答えを見逃さず、よくならない候補を早く除けました

CS2023 の AL-Strategies を扱う。候補全部を調べる前に、同じ答えを保つ条件と、次に調べる順を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の境界条件 | 代替 | 正の重量のみなら6から上限5以下に戻せない。時間の下限11は既知10より悪く、Xの下限7はYの9より小さい。 |

固定の正の値と下限の例。一般のA*の実装・証明、状態を再訪する場合、最悪時間、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Hart, Nilsson, Raphael A Formal Basis for the Heuristic Determination of Minimum Cost Paths](https://doi.org/10.1109/TSSC.1968.300136)
