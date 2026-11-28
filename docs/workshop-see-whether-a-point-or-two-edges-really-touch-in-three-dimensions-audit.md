# 上から交差して見える糸は、本当に触れているか確かめよう

CS2023 の GIT-Simulation を扱う。舞台係は本当に触れる糸だけを付け直し、上を通り越す糸はそのまま使いました。

## 検証の根拠

- 面 z=0、x,y≥0、x+y≤2。三点中甲のみ接触。基準線分と垂直な甲・乙の最短距離は0.2と0。

軸に平行な固定形状の例です。退化した三角形、平行な一般の辺、連続時刻の衝突・数値誤差処理は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Simulation 対応表](coverage-git-simulation.md)
