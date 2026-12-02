# 返事が来ない荷の数え直しを防ぐ

CS2023 の PDC-Programs を扱う。

## 検証の根拠

札の内容を選んで配送し、部屋をまたぐと名前だけでは値を受け取れないことを確認する。依頼消失と返信消失で送信元の表示は同じになるが、受信側の集計件数は異なる。二重送信の比較で、新しい番号は別件として処理し、同じ番号は保存した結果を読み出す。保存失敗や並行する再送の実装は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [HTTP Semantics §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)
