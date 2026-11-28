# 絵の窓を反転し、ぼかした場合と輪郭を強めた場合を比べよう

CS2023 の GIT-Image を扱う。工房は点の乱れにはぼかし、形を強調したい箇所には別の窓を試せました。

## 検証の根拠

- 相互相関20/畳み込み−20。中心だけ64の３×３窓で平均64/9とガウス型16。ラプラシアン＝−16、鮮鋭化後24。

固定の内部画素を計算します。画像全体の最適な強度、任意の境界条件での品質、自由なプログラムは評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SciPy: Multi-dimensional convolution](https://docs.scipy.org/doc/scipy/reference/generated/scipy.ndimage.convolve.html)
