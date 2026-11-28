# 三つの変換で、布の模様がどの成分に現れるか比べよう

CS2023 の GIT-Image を扱う。工房は布の大きな明暗、細部と周期を別の変換で取り出せました。

## 検証の根拠

- 2×2 DCTのDC4、v高域4、u高域0。半差・半平均のHaarは最下位の詳細0,0、上位の平均2・詳細2。無正規化DFTで[1,0,−1,0]→[0,2,0,2]。

小さな固定入力の係数を比較します。JPEGなどの完全な符号化、ウェーブレットの一般の規格、実際の圧縮率は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SciPy: Discrete Cosine Transform](https://docs.scipy.org/doc/scipy/reference/generated/scipy.fft.dct.html)
- [NumPy: Discrete Fourier Transform](https://numpy.org/doc/stable/reference/routines.fft.html)
