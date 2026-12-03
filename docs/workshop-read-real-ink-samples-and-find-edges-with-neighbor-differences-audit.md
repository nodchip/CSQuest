# 墨の濃さを比べて札の境目を見つけよう

CS2023 の AI-Vision を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 取得と標本化 | 実データの一行を固定し、照明を表す係数と二画素の集約で表示を再計算する。 |
| 抽出 | 隣の絶対差を求め、三つのしきい値で選ぶ位置を照合。 |
| 出力 | 分類と場所・個数の要求を切り替えて答えと照合。 |

実カメラと二次元認識の精度、用途ごとの測定や自由な実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI Optical Recognition of Handwritten Digits](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
