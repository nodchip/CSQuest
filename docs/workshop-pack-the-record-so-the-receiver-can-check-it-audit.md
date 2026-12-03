# 受取先で確かめられるよう札を包もう

CS2023 の PDC-Communication を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 形式 | DataViewで二つのバイト順を使い、同じ入力の読み戻しを比較。 |
| 圧縮 | 繰り返しの数を持つ模型で圧縮と復元を実行し、交互列も確認。gzipの別の試験では256のAが24バイトから復元する。 |
| 検証 | 固定した五つの包みで形式と受信長、展開量、相手の印を先に点検する。 |

ランレングスは模型の枠の数。実際の通信方式・運用の設計や認証の設定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python struct byte order](https://docs.python.org/3/library/struct.html#byte-order-size-and-alignment)
- [GZIP RFC 1952](https://www.rfc-editor.org/rfc/rfc1952.html)
