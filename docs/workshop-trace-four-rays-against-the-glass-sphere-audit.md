# 四本の光をガラス球に当てる

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

工房の目盛りから球の中心を引き、四本の横位置を求める。半径1、深さ3の断面を使い、最初の交差までの距離を平方根から計算する。球の中心を0.25動かし、接点の変化を確認する。二次方程式でも同じ距離を求め差を照合する。平行四本の固定模型で、複数物体、反射、実際の描画性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| WebGPUとCPU参照 | 直接 | RTX 4070のEdgeで横位置2/2.75/3/3.25をWGSLで別の仕事に割当。出力2/約2.33856225/3/−1（交差なし）、CPU対象との差が10⁻⁶未満で一致した。 |

平行な4本と平行移動した球の固定例。反射、影、一般の変換、複数物体、高い負荷や性能、任意の描画実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C WebGPU](https://www.w3.org/TR/webgpu/)
- [Physically Based Rendering sphere intersections](https://pbr-book.org/4ed/Shapes/Spheres)
