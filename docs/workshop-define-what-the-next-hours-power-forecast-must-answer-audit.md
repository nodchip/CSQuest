# 一軒の、次の１時間の電力を予測する仕事を決めた

CS2023 の AI-SEP を扱う。不明確な電力の用途を実際の過去資料で扱える予測として定義し、誤差と影響の指標を選ぶ。

## 検証の根拠

- UCI の一世帯の電力記録を用いる別分野の応用。目標は開始時点で次の１時間の平均有効電力を予測。kW と kWh、予測時点での観測と後日の正解を区別。

一世帯の教育用予測。電力の配分、設備の安全性、別の家庭への一般化や実運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 一世帯の電力測定データ](https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption)
