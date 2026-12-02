# 雨が運んだ砂を追いかけよう

CS2023 の GIT-Simulation を扱う。

## 検証の根拠

- 三つの区画を順に通り、水中の砂が0→0.40→0.25→0、地面が−0.40、+0.15、+0.25変わる。
- 簡易模型では水深をそろえ、下流側との水面高の差の半分を輸送上限として、流れのたびに計算し直す。閉じた出口では沈み、開いた出口では運び出される。地面と運び出した砂の合計は2.50。水深の変化や崩落、現地の予測は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Simulation 対応表](coverage-git-simulation.md)
