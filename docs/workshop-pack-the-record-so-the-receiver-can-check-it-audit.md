# 受け取った帳面を安全に開く条件を確かめられました

CS2023 の PDC-Communication を扱う。値と長さを共通形式にそろえ、圧縮後の大きさと元に戻ることを確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実際のバイト列で照合 | 直接 | Python struct のネットワーク順で256が01 00、gzipの固定入力A×256が24バイトに圧縮され、元の本文に戻ることを確認した。 |

一つの圧縮入力・形式の固定教材。実際の圧縮率は値や実装にも依存する。受信器の作成、暗号の実装、形式を違反する入力の実環境での再現は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python struct byte order](https://docs.python.org/3/library/struct.html#byte-order-size-and-alignment)
- [GZIP RFC 1952](https://www.rfc-editor.org/rfc/rfc1952.html)
