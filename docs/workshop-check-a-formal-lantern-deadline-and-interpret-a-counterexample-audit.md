# 道しるべを八拍までに点けよう

CS2023 の SPD-Embedded を扱う。

## 検証の根拠

- 直列の三工程を足し、八拍ちょうどと八拍を越す場合を比較する。
- 各工程の整数の時間と待ち時間を全探索し、試した組数・遅れた組数・具体例を表示する。上限を狭めたときと、待ち時間を条件に加えたときの差を確かめる。

全探索の結論は模型の時間範囲と直列の順序に限る。ソルバーの実操作や、実機の期限は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft Research Z3](https://www.microsoft.com/en-us/research/project/z3-3/)
