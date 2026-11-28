# 測定の間を補い、同じ値になる線と面を調べた

CS2023 の GIT-Visualization を扱う。値がある場所を可視化し、等値の線と面を補間で求め、実測の断面との違いを読む。

## 検証の根拠

- 直線補間 v(x)=2+6x で x=.5 に等値５。高さ０から２で値２から８の仮想空間は高さ１で５。全列の値が同じなら水平な等値面。

固定格子と直線補間。特殊な格子、折れたセル、等値面の一般実装や計測誤差の推定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Visualization 対応表](coverage-git-visualization.md)
