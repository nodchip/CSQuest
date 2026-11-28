# 覚えた窓で、画像の数字を見分ける流れをたどろう

CS2023 の GIT-Image を扱う。札の局所の模様から数字を選ぶ手順と、学習がどの条件で役立ったかが分かりました。

## 検証の根拠

- UCI Optical Recognition of Handwritten Digits の3/5/8、各100枚の訓練・各30枚の試験。TensorFlow.js 4.22.0 CPU の記録。8×8×1→6×6×8→3×3×8→72→3。学習前49/90、後89/90。

三つの数字と既存の学習実験の一例です。自由なモデル制作、別の分布での実測やすべての書き方への一般化は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
- [実験の構成と混同行列](workshop-train-and-check-a-convolutional-network-on-written-digits-audit.md)
