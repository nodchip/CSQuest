# ぼけとノイズを分け、絵の細かい部分を復元しよう

CS2023 の GIT-Image を扱う。工房は模様が弱くなった場所だけを見直し、細かい粒まで大きくならない倍率にしました。

## 検証の根拠

- 独立の単一周波数。W=.5/(.5²+.25)=1。MSE=(1−WH)²Sx+W²Sn。W=1なら.5、逆フィルタW=2なら1。

実数の単一周波数、既知の分散、独立の雑音を使います。未知のスペクトル推定、実画像全体の復元と知覚による評価は扱いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Wiener–Hunt deconvolution](https://scikit-image.org/docs/stable/api/skimage.restoration.html#skimage.restoration.wiener)
