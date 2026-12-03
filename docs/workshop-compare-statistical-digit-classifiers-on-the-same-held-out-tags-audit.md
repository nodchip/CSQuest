# 同じ数字札を二つの見本の探し方で読もう

CS2023 の AI-Vision を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 道具 | 8×8の空白連結成分を数え、近傍と重心で比較する対象を計算。 |
| 集計 | 原データから照合した300件で分類し、90件の適合率・再現率の分母を出す。 |
| 特徴 | 64特徴と16特徴をブラウザーで再計算し、最近傍88・90、重心89・89を確認する。 |

公開データの固定三クラス。別の書き手の全般的な性能や、自由な分類器の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 光学手書き数字データ](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
