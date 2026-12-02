# 二枚の道の札をつなごう

CS2023 の FPL-Logic を扱う。

## 検証の根拠

二枚の札のつながりを有向の辺から検査する。実在する二枚でも継ぎ目が違うと進めず、継ぎ目を統一すると参加者が目的地に着く。水車の二歩の道と塔の近道を実データで比較する。含意と確定 Horn 節の真偽を既存の hmTruth で計算し、ゲームでは三つの条件を代表例として試す。任意の Prolog コードや一般の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Logic Programming](https://www.cs.cornell.edu/courses/cs4110/2025fa/lectures/slides34.pdf)
- [SWI-Prolog 公式マニュアル](https://www.swi-prolog.org/pldoc/man?section=logic)
