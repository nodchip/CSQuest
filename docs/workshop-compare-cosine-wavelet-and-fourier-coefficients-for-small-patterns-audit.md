# 布の模様を三通りの目で見よう

CS2023 の GIT-Image を扱う。工房は布の大きな明暗、細部と周期を別の変換で取り出せました。

## 検証の根拠

- 2×2 DCTのDC4、v高域4、u高域0。半差・半平均のHaarは最下位の詳細0,0、上位の平均2・詳細2。無正規化DFTで[1,0,−1,0]→[0,2,0,2]。

小さな固定入力の係数を比較します。JPEGなどの完全な符号化、ウェーブレットの一般の規格、実際の圧縮率は評価しません。

## 操作型での確認

三種類の2×2の布では、上下・左右・斜めのDCT成分のいずれに大きな係数が出るかが変わる。Haarの対ごとの平均・半差では、[4,4,0,0] の明暗差が粗い段階に集まり、[4,0,4,0] の差は最初の二対に出る。四点の同じ波を一つずらすと、DFTの周波数1と3の係数が2、2から2i、−2iに変わる。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SciPy: Discrete Cosine Transform](https://docs.scipy.org/doc/scipy/reference/generated/scipy.fft.dct.html)
- [NumPy: Discrete Fourier Transform](https://numpy.org/doc/stable/reference/routines.fft.html)
