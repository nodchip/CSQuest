# 報酬が増える方向へ、選ぶ確率を調整した

CS2023 の AI-ML を扱う。行動の確率と報酬の関係から方策更新の向きを選び、網が近似できる対象を判断する。

## 検証の根拠

- 固定の2行動例 J(p)=4p+1(1−p)、導関数3、p=1/4→3/4で J=1.75→3.25。深層強化学習では状態から価値または方策を出す構成を比較。

固定一時点の例と模型。一般の勾配推定器、安定な実装、実機やゲーム全体の学習は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Sutton と Barto の強化学習書](http://incompleteideas.net/book/the-book-2nd.html)
