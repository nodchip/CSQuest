# 二つの姿勢の間でランタンを短く回そう

CS2023 の GIT-Animation を扱う。ランタンは文字を隠さない短い弧で回るようになりました。

## 検証の根拠

- 同じ軸で350°→370°（10°）は20°。中点は360°（0°）。符号を合わせない補間と比較。

軸順と同じ軸での回転の固定例です。一般の3次元曲線の設計、積分誤差と実機の速度は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Shoemake: Animating Rotation with Quaternion Curves](https://doi.org/10.1145/325334.325242)
