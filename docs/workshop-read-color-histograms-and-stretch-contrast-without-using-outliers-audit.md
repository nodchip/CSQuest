# 色を数え、絵の濃淡を読み取りやすくしよう

CS2023 の GIT-Image を扱う。色を数える表で二つの見本の差が分かり、絵巻の濃淡を広げられました。

## 検証の根拠

- 赤と緑の周辺分布は0/255各１。組は異なる。伸張値(104−8)×255/192=127.5。

二画素の色と固定の明度を扱います。一般の色管理、実画像の見え方、基準の自動判断は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Exposure](https://scikit-image.org/docs/stable/api/skimage.exposure.html)
