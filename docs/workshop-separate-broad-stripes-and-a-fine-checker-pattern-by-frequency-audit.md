# 大きな縞と細かい市松を、周波数で分けよう

CS2023 の GIT-Image を扱う。織り手は大きな明暗の波と小さな市松を別々に取り出し、どちらの処理で何が残ったか分かりました。

## 検証の根拠

- I(x,y)=128+32 cos(2πx/16)+24(−1)^(x+y)。非零はDC32768、(±1,0)4096ずつ、(8,8)6144。低域の範囲96〜160、高域は−24〜24。高域の表示だけ128を足す。

既知の合成画像で数値を計算し、固定の処理を選びます。任意の実画像での最適なフィルタやプログラム作成の能力を直接評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NumPy: Discrete Fourier Transform](https://numpy.org/doc/stable/reference/routines.fft.html)
