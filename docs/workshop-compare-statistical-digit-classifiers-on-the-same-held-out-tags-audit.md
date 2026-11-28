# 同じ手書き資料で特徴と分類の方法を比べた

CS2023 の AI-Vision を扱う。実資料の訓練と試験を分け、分類・特徴の選択と誤りの内訳を使う。

## 検証の根拠

- 独立した Python で UCI optdigits.tra のラベル3/5/8の先頭100件ずつ、optdigits.tes の先頭30件ずつを選び、二乗ユークリッド距離を使用。64特徴は最近傍88・重心89、16平均特徴は最近傍90・重心89。規則は必要条件の定性的比較。

三つのラベルの固定標本。自由な実装、特徴の最適化、全数字での精度や一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 光学手書き数字データ](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
