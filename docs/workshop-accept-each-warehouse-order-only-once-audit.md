# 注文札を照らし合わせて荷を取り置く

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

西と東から同じ注文札を送り、同じ返事で在庫が一度だけ減ることを確認する。同じ印で違う個数、不足、在庫ぴったりの注文も試す。祭りの銀貨と門の模型で、残高不足と行動の順を別々に確認する。固定の模型で、分散取引や実運用の認証・会計・ゲームサーバーの実装は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| SQLiteの在庫と名札 | 直接 | 固定の5個からAの2個を予約し、残り3。A同一内容の再送と4個の不一致、Bの不足で在庫が変わらないことを実行で確認した。 |

一つのローカルDBと固定の注文。通貨の実装や多人数ゲームの実装、分散取引、実運用、利用者管理やコード作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite transactions](https://www.sqlite.org/lang_transaction.html)
- [HTTP Semantics idempotency](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)
