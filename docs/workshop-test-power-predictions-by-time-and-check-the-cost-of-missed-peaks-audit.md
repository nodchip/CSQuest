# 実際の電力記録で時期と高い消費の予測を比べた

CS2023 の AI-SEP を扱う。期間と負荷で実際の予測を評価し、誤りの傾向と運用時に測る影響を決める。

## 検証の根拠

- UCI の実データを Python で比較。３時点の完全な60分が揃う時間を採用。６月715時間の MAE 0.5092/0.4838 kW、７月740時間0.4287/0.5020。７月実平均2 kW以上15時間で予測−実測平均 −1.4153/−1.4501、過小は双方14時間。社会影響の選択肢は架空。

二つの固定基準と一世帯。実供給・節約・被害の因果や他地域への一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 一世帯の電力測定データ](https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption)
