# 命令ごとの時計を数え、装置を組み直す

CS2023 の SF-Evaluation を扱う。同じ仕事のCPU時間を、命令数×平均CPI÷クロック周波数として求める。命令・データのミスを足す例は単純な模型で、実機で複数の待ちが重なる場合は仮定が違う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令数と時間 | 直接 | 命令構成が異なるPとQ、命令数と平均CPIが反対に動く例で時間を照合する。 |
| 構成の効果 | 代替 | 既存の命令・データのミスの記録を実行し、1周期の基本時間、追加周期、平均CPIを求め、構成で触る数を選ぶ。 |

CPIからCPUの実行時間を求める固定の模型。OSの時間や通信待ちなどの経過時間、命令の実機測定、自由記述の説明は含まない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS3410 Pipelining and Performance](https://courses.cs.cornell.edu/cs3410/2026sp/notes/pipelining.html)
