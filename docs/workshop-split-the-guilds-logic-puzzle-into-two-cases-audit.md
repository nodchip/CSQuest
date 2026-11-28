# 違う枝を別々に試して、三つの条件を満たせました

CS2023 の PDC-Algorithms を扱う。式の候補を分け、それぞれが満たす条件をまとめて、成功する割当てを見つけた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の論理式 | 直接 | Pythonで全8組の真偽を列挙。唯一の成立はA偽、B真、C偽。A真の枝ではCと非Cを同時に要求する。 |

3変数の固定式。任意のSATソルバー、並行論理プログラムの記述、伝播・学習、実行速度や一般の検証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Davis, Logemann, Loveland propositional decision procedure](https://doi.org/10.1145/368273.368557)
