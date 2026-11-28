# 三角形で六つの面を張り、立方体を作った

CS2023 の GIT-Modeling を扱う。三角形のパッチから多面体を組み、共有する辺と向きを確認する。

## 検証の根拠

- 六面ごとに四角を２三角形。8頂点、12辺＋6対角線、12三角形で Euler 標数2。上面ABCの外積(0,0,1)、順序反転で(0,0,−1)。

固定の立方体で作成を代替。一般の曲面分割、任意のモデル作成、自己交差・非多様体の処理は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Modeling 対応表](coverage-git-modeling.md)
