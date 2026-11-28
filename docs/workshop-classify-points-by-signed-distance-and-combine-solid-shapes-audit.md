# 立方体と球から、重なる形やくり抜いた形を作った

CS2023 の GIT-Modeling を扱う。基本立体の内外を確かめ、符号と集合操作を使い分けて合成形を選ぶ。

## 検証の根拠

- 半径2の球のSDFは norm(p)−2。固定標本の和 {P,Q,R}、共通 {P}、差 A\B は {Q}。負を厳密な内部として min/max/max(dA,−dB) を比較。境界の所属は実装の決め方による。

固定の球と標本、符号の内部判定。複合形の距離の厳密計算、自由な形状モデリング、数値誤差や実ツールは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Modeling 対応表](coverage-git-modeling.md)
