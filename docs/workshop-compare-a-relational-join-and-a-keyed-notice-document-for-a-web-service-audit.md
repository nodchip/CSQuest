# 便と予約を結びつける台帳と、一枚で取り出す知らせを比べよう

CS2023 の SPD-Web を扱う。港は予約の関係を台帳で守り、公開の知らせは便ごとに読める形にしました。

## 検証の根拠

- ゲーム内で東便を09:10から09:20に変更し、時刻を台帳で管理する場合と、予約札へも写して一方だけ直す場合を比べる。
- 便の番号を指定して一枚取り出す場合と、出発時刻を条件に案内を順に探す場合で、調べる枚数と結果を比較する。
- 別途行った SQLite の実験では、予約3件を便に結合した。東便を一か所で09:15に更新すると予約1・2が変わり、西便の予約3は09:35のままだった。JSON の文書1件をキーで取り出した。

小さなSQLite結合とキーで読む文書の模型です。NoSQL製品の実運用、同時更新、複製、一般の性能は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite SELECT](https://www.sqlite.org/lang_select.html)
- [SQLite JSON functions](https://www.sqlite.org/json1.html)
