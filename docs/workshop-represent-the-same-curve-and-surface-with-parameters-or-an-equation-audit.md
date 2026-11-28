# 曲線と曲面を、点を作る式と条件を調べる式で表した

CS2023 の GIT-Modeling を扱う。曲線と曲面の生成・点検を二表現で試し、使う範囲をそろえて比較する。

## 検証の根拠

- 曲線 c(t)=(t,t²)、F=x²−y。曲面 (u,v,uv) と G=z−xy、u,vまたはx,y ∈[0,1]。(0.5,0.25,0.125)は両表現内、(1,2,2)は等式のみで範囲外。

固定の多項式２例。任意曲面の逆写像、パラメーターの均一な弧長、数値誤差や実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Modeling 対応表](coverage-git-modeling.md)
