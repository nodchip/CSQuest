# 舞台の煙を風で動かそう

CS2023 の GIT-Simulation を扱う。

## 検証の根拠

既存の8×8数値模型を実際に操作して、毎回の濃さを描き、投影前後の発散を比較する。実煙の精度、任意ソルバーの実装、厳密な濃さ保存は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stam: Stable Fluids](https://doi.org/10.1145/311535.311548)
