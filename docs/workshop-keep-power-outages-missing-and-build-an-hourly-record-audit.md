# 消費記録を時刻でまとめ、欠けた時間を区別した

CS2023 の AI-SEP を扱う。実データで前処理と欠測の範囲を決め、時系列の密度と標本の広さを区別する。

## 検証の根拠

- 公開ファイルの2,075,259行を Python で走査し、欠測25,979。有効電力の2010年７月欠測１分、８月7,226分。カレンダー時刻で分をまとめ、60の異なる分の値がある時だけ平均を採用。

規則を選択する代替。自由な入力整形、他世帯への汎化、欠けた値の復元、全データの品質を調べる力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 一世帯の電力測定データ](https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption)
