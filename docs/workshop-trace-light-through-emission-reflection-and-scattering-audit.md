# 灯から届く光の道と測る量を区別した

CS2023 の GIT-Rendering を扱う。光の経路と測る場所を理解し、方向の値から表面の量を有限の近似で求める。

## 検証の根拠

- 物理的に基づく描画の放射測定の定義を参照。領域中の L=4, Ω=0.5, cosθ=0.5 を一定として照度1 W/m²、面積3で3 W。実際の積分は方向別の L と余弦を使う。

一様近似の固定値。実測、詳細な散乱方程式、複数波長や任意材質は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Physically Based Rendering の放射測定](https://pbr-book.org/4ed/Radiometry%2C_Spectra%2C_and_Color/Radiometry)
