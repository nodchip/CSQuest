# 布の模様をつながりで分け、形の大きさを調べよう

CS2023 の GIT-Image を扱う。工房は角の点をつなぐかを決め、同じ決まりで布の模様を数えて測れました。

## 検証の根拠

- ４連結は3成分、８連結は2成分。正方形Aは面積4・辺周長8・重心(.5,.5)、斜め画素と合わせると5・12・(.8,.8)。

既知の二値画像と格子の辺を使います。写真での分割、部分画素の輪郭、実物の周長の測定は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Measure region properties](https://scikit-image.org/docs/stable/auto_examples/segmentation/plot_regionprops.html)
