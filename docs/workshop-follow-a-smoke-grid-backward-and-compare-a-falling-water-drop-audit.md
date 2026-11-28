# 霧の行き先を逆にたどり、水滴の軌道と比べよう

CS2023 の GIT-Simulation を扱う。工房は水滴、まとまった水、霧に合わせて、別の動かし方を選べました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| x | 出 | 発 | = | 2 | − | . | 7 | 5 | = | 1 | . | 2 | 5 | 、 | 濃 | 度 | = | . | 4 | + | ( | . | 8 | − | . | 4 | ) | × | . | 2 | 5 | = | . | 5 | 。 | P | I | C | は | 速 | 度 | 、 | F | L | I | P | は | 格 | 子 | の | 速 | 度 | 増 | 分 | を | 粒 | 子 | へ | 返 | す | 。 |

一次元の一回の移流と方式の比較です。実際のPIC・FLIP、水面の復元、非線形な抵抗、高精度な予測は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stam: Stable Fluids](https://doi.org/10.1145/311535.311548)
- [Zhu and Bridson: Animating Sand as a Fluid](https://www.cs.ubc.ca/~rbridson/docs/zhu-siggraph05-sandfluid.pdf)
