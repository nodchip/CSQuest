# たくさんの札を所ごとに集計し、正しい平均を出そう

CS2023 の SPD-Interactive を扱う。工房は札を分けて数え、全部を一緒に調べたときと同じ集計を得ました。

## 検証の根拠

- 四か所分の架空の札を、同じ場所・品目・数量ごとに枚数で表す。場所と品目を選ぶと対象の枚数、合計、平均が変わる。
- 二枚分の平均4と八枚分の平均9を単純に平均すると6.5になる。枚数と合計を合わせると、十枚全体の平均8を得られる。

ゲーム内では枚数と数量で集約した模型を使う。別途 SQLite 3.53.4 で20万件の合成データを集計した。クラウドや分散実行の計測、費用や自由な問い合わせは評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google BigQuery Documentation](https://cloud.google.com/bigquery/docs/introduction)
- [Apache Spark Programming Guide](https://spark.apache.org/docs/latest/rdd-programming-guide.html)
