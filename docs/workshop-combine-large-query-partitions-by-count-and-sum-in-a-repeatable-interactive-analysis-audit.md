# たくさんの札を所ごとに集計し、正しい平均を出そう

CS2023 の SPD-Interactive を扱う。工房は札を分けて数え、全部を一緒に調べたときと同じ集計を得ました。

## 検証の根拠

- 20万件の架空の札。場所ごとの件数／４か所で各50,000件、場所ごとの合計／25万・30万・25万・30万、次の分析／必要な範囲の対象を絞り、件数と合計で平均を求める。
- 分けて調べた結果を合成する。一つ目／２件で８、二つ目／８件で72、全体／10件。合計を足して80。

SQLite 3.53.4 の20万件の合成データを使うローカル実行です。BigQuery・Sparkのクラウドや分散実行、費用や自由な問い合わせは評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google BigQuery Documentation](https://cloud.google.com/bigquery/docs/introduction)
- [Apache Spark Programming Guide](https://spark.apache.org/docs/latest/rdd-programming-guide.html)
