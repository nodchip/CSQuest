# 谷の鳥がぶつからず、群れの向きを変えられるようにしよう

CS2023 の GIT-Simulation を扱う。鳥たちは近づきすぎない距離を保ちながら、同じ方へ谷を抜けました。

## 検証の根拠

- 二点の中心(0.5,1)、平均速度(0.5,0.5)、自身の速度(1,0)。規則の合成(−2,1.5)を0.8倍。

二個体から一回進路を選ぶ固定模型です。長時間の挙動、生物の実際の規則、衝突回避の保証は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Reynolds: Flocks, Herds, and Schools](https://www.cs.toronto.edu/~dt/siggraph97-course/cwr87/)
