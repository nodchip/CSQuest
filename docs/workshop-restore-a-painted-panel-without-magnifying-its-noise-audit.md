# ぼけと粒が重なった絵の復元

CS2023 の GIT-Image を扱う。工房は模様が弱くなった場所だけを見直し、細かい粒まで大きくならない倍率にしました。

## 検証の根拠

- 独立の単一周波数。W=.5/(.5²+.25)=1。MSE=(1−WH)²Sx+W²Sn。W=1なら.5、逆フィルタW=2なら1。

実数の単一周波数、既知の分散、独立の雑音を使います。未知のスペクトル推定、実画像全体の復元と知覚による評価は扱いません。

## 操作型での確認

四区画を使い、隣との混合、加法ノイズ、量子化を別々に実行する。単一成分の復元では、ぼけの係数0.5と雑音の分散0.25で、逆フィルタの期待二乗誤差は1、Wienerの誤差は0.5。雑音が0のときは両方の倍率が2となり、係数0では観測から成分を復元できない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Wiener–Hunt deconvolution](https://scikit-image.org/docs/stable/api/skimage.restoration.html#skimage.restoration.wiener)
