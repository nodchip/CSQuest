# 手書きの数字札を道具で読もう

CS2023 の GIT-Image を扱う。札の局所の模様から数字を選ぶ手順と、学習がどの条件で役立ったかが分かりました。

## 検証の根拠

- UCI Optical Recognition of Handwritten Digits の3/5/8、各100枚の訓練・各30枚の試験。TensorFlow.js 4.22.0 CPU の記録。8×8×1→6×6×8→3×3×8→72→3。学習前49/90、後89/90。

三つの数字と学習実験の一例です。自由なモデル制作、別の分布での実測やすべての書き方への一般化は評価しません。

## 操作型での確認

UCI 原ファイルのハッシュを検査して同じ学習を再実行し、初期・学習済みの重みと試験札90枚を収録した。ゲームはブラウザー内で3×3の演算とReLU、区画ごとの最大値、出力の計算を実行する。窓と8×8・6×6・3×3の段階を切り替えたあと、同じ90枚を初期と学習後の重みで各々推論する。結果は学習前49枚、学習後89枚。読み違えた5が1枚残る。再学習はブラウザー内で行わない。再生成は TensorFlow.js 4.22.0 をインストールしたディレクトリとUCIの原ファイルを置いたディレクトリを揃え、`node scripts/build-workshop-digit-model.mjs <原ファイルのディレクトリ> <パッケージのディレクトリ>` を実行する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
- [データの著作者とライセンス](uci-digits.md)
- [実験の構成と混同行列](workshop-train-and-check-a-convolutional-network-on-written-digits-audit.md)
