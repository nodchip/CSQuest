# 取り込んだ画像から数字の境目を見つけた

CS2023 の AI-Vision を扱う。実データの部分に境界抽出の規則を適用し、取得・表現の違いと、用途による出力の違いを判断する。

## 検証の根拠

- UCI データの optdigits.tes の先頭のラベル3の先頭８成分を読み出した。元データは 32×32 の二値像を 4×4 の非重複ブロックで合計した8×8。上段は [0,0,7,15,13,1,0,0]。絶対隣接差のしきい値8以上で境界は３–４と５–６。

一行の固定値で実装を代替。カメラ取得、任意の画素配列を読む実装、二次元エッジの精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
