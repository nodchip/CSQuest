# 二つの窓口で同じ帳面を使えるようにしよう

CS2023 の DM-Core を扱う。

## 検証の根拠

四条件の有無を選んで、既存の試験例の結果を比べる。荷の移動と二人の更新を計算して、合計や最終値を実際の操作結果に表示する。現実のデータベース全体の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL 19 の制約](https://www.postgresql.org/docs/19/ddl-constraints.html)
- [PostgreSQL 19 の権限](https://www.postgresql.org/docs/19/ddl-priv.html)
- [PostgreSQL 19 の取引の解説](https://www.postgresql.org/docs/19/tutorial-transactions.html)
- [PostgreSQL 19 の取引の分離](https://www.postgresql.org/docs/19/transaction-iso.html)
