# 色を数え、絵の濃淡を読み取りやすくしよう

CS2023 の GIT-Image を扱う。色を数える方法と濃淡を調整する範囲を切り替え、絵と数値を比較する。

## 検証の根拠

- 二つの見本とも赤と緑を別々に数えると0と255が一つずつ現れる。赤と緑の組を数えると見本の違いが分かる。
- 明るさの両端を一つずつ外して範囲を8から200にすると、104は127.5に変わる。8と200がそれぞれ0と255に移る結果も確かめる。

二画素の色と固定の明度を扱います。一般の色管理、実画像の見え方、基準の自動判断は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Exposure](https://scikit-image.org/docs/stable/api/skimage.exposure.html)
