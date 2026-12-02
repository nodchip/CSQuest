# 糸が飾りに触れる場所を探そう

CS2023 の GIT-Simulation を扱う。

## 検証の根拠

- 糸先を動かし、三角形の輪郭と高さを独立に確かめる。上から同じ位置でも、高さを0.1上げると触れない。高さを合わせても輪郭の外では触れない。
- 二本目の糸を上下に動かし、さらに端を縮める。設定した垂直な二線分の最短距離が0.2、0、0.5に変わる。厚み、一般の向き、数値誤差は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Simulation 対応表](coverage-git-simulation.md)
