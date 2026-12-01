# 二つの姿勢の間でランタンを短く回そう

CS2023 の GIT-Animation を扱う。ランタンは文字を隠さない短い弧で回るようになりました。

## 検証の根拠

- 同じ軸で350°→370°（10°）は20°。中点は360°（0°）。符号を合わせない補間と比較。

軸順と同じ軸での回転の固定例です。一般の3次元曲線の設計、積分誤差と実機の速度は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Shoemake: Animating Rotation with Quaternion Curves](https://doi.org/10.1145/325334.325242)

## 操作版

二つの軸を回す順と観察する印を選び、変換した向きを求める。350°から10°の区間では、目盛りをそのままたどる場合と短い道で回る場合の中間角度と回転量を観察する。球面線形補間の一般式は達成解説で扱う。

`tests/workshop-measurements.test.js` で実測値と進行を確認する。`scripts/workshop-choose-a-rotation-for-a-lantern-between-two-key-poses.playwright.js` は幅390px・1280pxで、途中保存・再開、条件を変えた測定、達成、結末を検証する。
