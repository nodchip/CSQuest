# 条件札を線の問題に写せました

CS2023 の AL-Complexity を扱う。同値の両方向、帰着の向き、変換時間、候補の検証をそろえた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 3-SATから独立集合への帰着 | 固定例と構成 | 三節の札から同節・相補の辺を作る。目標枚数は節数。一般にも各節がクリークであるため、節数の独立集合は各節から一枚ずつ選び、割当てを誘導する。 |

構成の部品を選ぶ代替評価。他の問題への新しい帰着や形式的な証明の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [Stephen Cook の公式解説](https://www.claymath.org/library/monographs/MPPc.pdf)
