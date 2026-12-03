# 灯りが変わっても読める門の案内を作ろう

CS2023 の GIT-Shading を扱う。

## 検証の根拠

静止画で色を描き、単純な8ビット濃度の差を計算する。輝度コントラストへの適合判定やプレイヤー個々の知覚、点滅の周波数は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Evaluation of Critical Flicker-Fusion Frequency Measurement Methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC5688103/)
