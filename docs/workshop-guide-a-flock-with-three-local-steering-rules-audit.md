# 鳥の群れを谷の模型で飛ばそう

CS2023 の GIT-Simulation を扱う。

## 検証の根拠

- 原点の鳥に対し、距離1.25未満の近傍から分離、距離2.5以内の鳥から整列と集合を計算する。
- 重み2、1、1で合成した変更量は(−2,1.5)。長さ2.5に上限2を適用して(−1.6,1.2)とする。三羽が同じ時刻の情報を読み、位置と速度を一斉更新する。生物の行動や衝突回避の保証は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Reynolds: Flocks, Herds, and Schools](https://www.cs.toronto.edu/~dt/siggraph97-course/cwr87/)
