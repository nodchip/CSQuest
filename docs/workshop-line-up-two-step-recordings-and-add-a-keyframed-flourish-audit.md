# 足取りをそろえ、手を振る仕草を足そう

CS2023 の GIT-Animation を扱う。

## 検証の根拠

- 左足接地の二つの記録を、根元の位置と向きがそろうよう変換してから混ぜる。位置を合わせても別の足で支える場面同士では、両方の足が床から離れる。
- 一つの姿勢で同じ軸の腕の角度を20×0.75+60×0.25=30°とし、腕にだけ+10°を重ねる。試しに足まで上げると接地が失われる。時刻対応の自動化や任意の軸の回転は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Kovar and Gleicher: Registration Curves](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/RegistrationCurves/)
