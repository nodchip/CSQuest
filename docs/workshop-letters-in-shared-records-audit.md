# 違う言葉の名前を、同じ台帳に残す

CS2023 の FPL-SEP を扱う。異なる言語の例をUTF-8で保存し、長さを数える単位、読み直しの妥当性、同一視の規則を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 保存と読取り | 灯花、caféを同じUTF-8で読み直す。不正なバイトを拒否 | TextEncoderと厳密なTextDecoderを実行 |
| 長さ | A、灯、アクセント二方式、複数コードポイントの絵文字を比較 | UTF-8、コードポイント、Intl.Segmenterの結果を照合 |
| 照合 | アクセントの並びが異なり、NFCで同じになる | 固定の二つの名前で確認 |

固定のUnicodeの例を扱う。全ての言語・文字表示、読み上げ、地域の並べ方や広い範囲の入力正規化の設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Unicode Standard](https://www.unicode.org/versions/latest/)
- [Unicode Normalization](https://www.unicode.org/reports/tr15/)
- [Unicode Text Segmentation](https://www.unicode.org/reports/tr29/)
- [WHATWG Encoding](https://encoding.spec.whatwg.org/)
