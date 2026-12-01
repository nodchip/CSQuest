# 角が触れる糸を一つの模様にしよう

CS2023 の GIT-Image を扱う。工房は角の点をつなぐかを決め、同じ決まりで布の模様を数えて測れました。

## 検証の根拠

- ４連結は3成分、８連結は2成分。正方形Aは面積4・辺周長8・重心(.5,.5)、斜め画素と合わせると5・12・(.8,.8)。

既知の二値画像と格子の辺を使います。写真での分割、部分画素の輪郭、実物の周長の測定は評価しません。

## 操作型での確認

辺の接触だけをたどると3成分、角の接触もたどると2成分。左の四角を含む成分で、面積は4から5、周長は8から12、重心は（0.5、0.5）から（0.8、0.8）になる。辺を共有する部分を周長から除く。既存の連結成分探索を使い、各成分を色と数値で示す。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Measure region properties](https://scikit-image.org/docs/stable/auto_examples/segmentation/plot_regionprops.html)
