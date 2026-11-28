# 同じ値の境目を三角形で張り、輪郭を残した

CS2023 の GIT-Modeling を扱う。点配置と等値面を使う二種類の生成を比べ、等値三角形を作って平滑化を判断する。

## 検証の根拠

- 四面体 A負、他正、値は±1。正負の３辺のちょうど中点を結ぶ１三角形。共有面の分割を合わせる条件。頂点値3を隣平均1へ1/2移動して2。デローニーの空の外接円条件と分離。

一四面体と頂点の高さの固定例。一般のDelaunay・marching cubes・tetrahedraの実装、曖昧な面の全処理と実ジオメトリへの適用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Modeling 対応表](coverage-git-modeling.md)
