# 同じ仕事に使う電気と時間を比べる

CS2023 の FPL-Systems を扱う。同じ仕事で電力・時間・エネルギー、電力の排出原単位を分けて比較する。手順を変えるときは、同じ結果かと処理回数も確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 時間・電力とエネルギー | 同じ仕事の600、480、720J。速い場合でも電力の違いで順は変わる | 平均電力と秒の積を固定数で評価 |
| 運転時の排出 | 原単位が異なると、エネルギーの小さいBも運転時の排出が大きくなり得る | Green Software Foundation SCI のエネルギーと原単位の部分を使用 |
| 同じ結果で変更 | 50件の結果は一致、毎回の探索46,275比較と索引1,000件・50回検索 | 実際の JavaScript で結果・処理回数を照合。消費の実測とは分ける |

電力・原単位は例示用の仮定。実際の装置のエネルギー、製造・廃棄の負荷、一般の測定設計と自由な説明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Green Software Foundation Software Carbon Intensity](https://sci.greensoftware.foundation/)
- [EIA Measuring electricity](https://www.eia.gov/energyexplained/electricity/measuring-electricity.php)
