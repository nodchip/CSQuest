# 波紋が隣へ伝わる高さと、水の出入りを計算しよう

CS2023 の GIT-Simulation を扱う。水槽の模型で、小さな波紋が隣へ伝わり、区画の水の量も追えるようになりました。

## 検証の根拠

- 小振幅の波では係数(cΔt/Δx)²=.25、中央.05、隣.025。浅水では別例として8+1.5−.5=9 L。

小さい線形波と、水の量を一度更新する固定例です。浅水方程式の運動量、濡れた面の移動、流体の実測精度は対象外です。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Simulation 対応表](coverage-git-simulation.md)
