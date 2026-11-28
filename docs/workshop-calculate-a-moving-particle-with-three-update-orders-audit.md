# 水滴の位置を、時間の進め方を変えて求めよう

CS2023 の GIT-Simulation を扱う。工房は水滴の軌跡を描き、ばねのように力が変わる場合にも確かめ方を用意しました。

## 検証の根拠

- x0=0 v0=2 a=−4 dt=.5 に対し、前進 x1=1、半陰的 x1=0、中点 x1=.5、いずれも v1=0。一定加速度の解析解 x1=.5。

固定の一次元ケースと検証方針です。任意の力のプログラム、一般の安定性証明と実験は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Witkin: Particle System Dynamics](https://www.cs.cmu.edu/~baraff/sigcourse/)
