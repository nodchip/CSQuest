# 回転と移動を、平面と立体に順に使った

CS2023 の GIT-Rendering を扱う。二つの固定点に順序付き変換を行い、同次座標と軸を立体へ広げる。

## 検証の根拠

- ２次元 Rz90(1,2)+(3,4)=(1,5)。３次元 Rx90(1,2,3)+(1,0,4)=(2,−3,6)。同次座標は２次元3×3、３次元4×4、点w=1・方向w=0。

固定の90度と移動の代替評価。任意の行列実装、数値安定性、自由記述の計算は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Rendering 対応表](coverage-git-rendering.md)
