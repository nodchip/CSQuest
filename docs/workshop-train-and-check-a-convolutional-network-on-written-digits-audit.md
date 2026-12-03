# 練習した台で初めて見る数字札を読もう

CS2023 の AI-Vision を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 層 | 既存のreadDigitCardで入力、畳み込み、プーリングの結果を描く。 |
| 訓練 | UCIの固定の60件で分類層をブラウザー内で最適化し、独立した30枚ずつで確認する。 |
| 評価 | 保存された全層学習前後の重みで90件を推論し、実際に動かした最近傍と比較。 |

固定の特徴抽出層での訓練は全層学習とは別。全層のコード実装、他の書き手・数字での一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 光学手書き数字データ](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
- [TensorFlow.js Layers API](https://js.tensorflow.org/api/latest/#layers.conv2d)
