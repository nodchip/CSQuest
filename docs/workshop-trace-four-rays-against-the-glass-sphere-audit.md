# 四本の光が球に触れる場所を確かめられました

CS2023 の PDC-Algorithms を扱う。球を基準とする座標を使って、画面の光ごとの交差を求めた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| WebGPUとCPU参照 | 直接 | RTX 4070のEdgeで横位置2/2.75/3/3.25をWGSLで別の仕事に割当。出力2/約2.33856225/3/−1（交差なし）、CPU対象との差が10⁻⁶未満で一致した。 |

平行な4本と平行移動した球の固定例。反射、影、一般の変換、複数物体、高い負荷や性能、任意の描画実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C WebGPU](https://www.w3.org/TR/webgpu/)
- [Physically Based Rendering sphere intersections](https://pbr-book.org/4ed/Shapes/Spheres)
