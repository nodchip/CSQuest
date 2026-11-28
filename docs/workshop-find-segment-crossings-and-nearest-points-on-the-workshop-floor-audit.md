# 交わる線と、一番近い位置を見つけた

CS2023 の GIT-Modeling を扱う。２次元の線分判定を、延ばした線の交点、近い点、重なり方を手掛かりに解く。

## 検証の根拠

- 水平線分[0,4]×{0}では x=2 は交差、x=5は範囲外。P=(2,2)は距離2、Q=(5,2)は端(4,0)まで√5。同一直線の[0,4]∩[2,6]=[2,4]。

水平と垂直の固定例。一般の交差実装、丸め誤差、曲線と広がりのある形は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Modeling 対応表](coverage-git-modeling.md)
