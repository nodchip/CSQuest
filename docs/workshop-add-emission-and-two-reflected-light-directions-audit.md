# 二つの方向から来た光と、面が出す光を合わせた

CS2023 の GIT-Rendering を扱う。放出と反射の和を方向ごとに近似し、間接光と一般の方程式とのつながりを判断する。

## 検証の根拠

- 二方向の灯を個別にともす。BRDFを0.25 sr⁻¹に固定し、反射を12×0.25×1×1=3と8×0.25×0.5×1=1で計算する。
- 飾り自身が発する光2を加えると合計6。正面の灯を遮ると3になり、飾りの灯も消すと1になる。正面を遮ったまま壁の布を外すと、壁を経由する光が1加わる。

一定のBRDFと離散方向を使い、別の壁を一度経由する入射は既知の値とする。多重反射の数値解や実測は評価範囲外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Physically Based Rendering の光輸送](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm)
