# 同じ注文を二度受け付けず、在庫を守れました

CS2023 の PDC-Algorithms を扱う。注文の重複を防ぎ、在庫が足りる場合だけ記録し、別の用途の条件も考えた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| SQLiteの在庫と名札 | 直接 | 固定の5個からAの2個を予約し、残り3。A同一内容の再送と4個の不一致、Bの不足で在庫が変わらないことを実行で確認した。 |

一つのローカルDBと固定の注文。通貨の実装や多人数ゲームの実装、分散取引、実運用、利用者管理やコード作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite transactions](https://www.sqlite.org/lang_transaction.html)
- [HTTP Semantics idempotency](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)
