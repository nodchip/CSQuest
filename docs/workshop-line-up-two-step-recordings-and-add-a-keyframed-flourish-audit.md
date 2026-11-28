# 二つの足取りを合わせ、腕の動きだけ原画で足そう

CS2023 の GIT-Animation を扱う。舞台係は足取りをつなぎ、胴の動きと足場を残したまま腕の演技を足しました。

## 検証の根拠

- 左足接地同士を対応。角度20×.75+60×.25=30°、原画の腕調整後40°。

同じ軸の一時刻を計算します。時間の自動調整、多関節の再割り当て、実キャプチャの品質は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Kovar and Gleicher: Registration Curves](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/RegistrationCurves/)
