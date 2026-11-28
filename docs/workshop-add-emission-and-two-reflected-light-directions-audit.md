# 二つの方向から来た光と、面が出す光を合わせた

CS2023 の GIT-Rendering を扱う。放出と反射の和を方向ごとに近似し、間接光と一般の方程式とのつながりを判断する。

## 検証の根拠

- BRDF=0.25 sr⁻¹を固定。反射は12×0.25×1×1=3と8×0.25×0.5×1=1。放出2で合計6、A遮蔽で3。残りの方向は０という有限近似。

二方向、一定BRDF、固定発光。他の面の再帰的な数値解、実測、実世界の照明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Physically Based Rendering の光輸送](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm)
