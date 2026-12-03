# 最後の一席は、席を取れた人にだけ渡そう

CS2023 の SEC-Coding を扱う。

## 検証の根拠

二か所の正当な申し込みを一席の帳面でモデル化する。実SQLiteでは両方が1席を読んだ後、条件付き更新で変更件数が1と0、残席が0になることを照合する。実運用の並行性や負荷は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Transactions](https://www.sqlite.org/lang_transaction.html)
