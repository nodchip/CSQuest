# 計算、データを運ぶ時間、返事を待つ時間のどれが大きいか調べよう

CS2023 の SE-Validation を扱う。工房は検査で見つかったことと、まだ判断できないことをまとめました。

## 検証の根拠

- 甲／80／15／5、乙／15／80／5、丙／15／5／80。
- 計算／入力を保持し、計算の回数や実行時間を調べる、メモリー帯域／運べるデータ量を時間で割る。同じ量なら帯域により転送時間が変わる、遅延／転送する量が少なくても最初の応答を待つ。独立した待ちの重なりも調べる。

仮の時間を順に足す模型です。実際の計算機、メモリー階層、待ちの重なりや実測は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NERSC: Roofline Performance Model](https://docs.nersc.gov/tools/performance/roofline/)
