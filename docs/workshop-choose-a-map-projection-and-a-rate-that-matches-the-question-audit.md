# 面積と角度を見分けて地図を選んだ

CS2023 の GIT-Visualization を扱う。投影が何を保つかと、数を地図に載せるときの分母を目的に合わせる。

## 検証の根拠

- 球面・半径１の正距円筒 y=φ とメルカトル y=ln tan(π/4+φ/2)。0–30度は約.524/.549、45–75度は約.524/1.146。地域例は40/1000と80/4000で千人あたり40,20。

地理座標は球面の固定例。実際の測地系、地図ライブラリ、一般の領域集計や投影実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PROJ のメルカトル投影](https://proj.org/en/stable/operations/projections/merc.html)
