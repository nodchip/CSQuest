# 霧がどこから来たか調べよう

CS2023 の GIT-Simulation を扱う。

## 検証の根拠

風の逆追跡と補間を計算する。二粒の模型で、格子速度そのものと増分を別に返す。完全なPIC/FLIP実装、水面の復元、空気抵抗の実測は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stam: Stable Fluids](https://doi.org/10.1145/311535.311548)
- [Zhu and Bridson: Animating Sand as a Fluid](https://www.cs.ubc.ca/~rbridson/docs/zhu-siggraph05-sandfluid.pdf)
