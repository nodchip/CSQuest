# 結晶の手前と奥を透かし、色の混ざり方を読んだ

CS2023 の GIT-Visualization を扱う。密度から描画する値を決め、視線上で実際の割合を計算し、サンプルの間隔による見逃しを判断する。

## 検証の根拠

- ２点のα=0.5で、手前重み0.5、奥(1−.5)×.5=.25、背景(1−.5)²=.25。逆方向で赤青だけが入れ替わる。固定の透過で、間隔を変える場合は不透明度の補正も考える。

二点、単一の視線、照明なし。実データの補間、照明、一般の転送関数、間隔の不透明度補正の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Visualization 対応表](coverage-git-visualization.md)
