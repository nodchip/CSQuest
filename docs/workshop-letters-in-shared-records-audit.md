# いろいろな名前を台帳へ書いて読み直そう

CS2023 の FPL-SEP を扱う。

## 検証の根拠

TextEncoder、TextDecoder、Intl.Segmenter と NFC を固定の札で動かす。符号化の誤りと、保存単位・表示の長さ・名前の照合を区別する。任意の言語の表示や読み上げは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Unicode Standard](https://www.unicode.org/versions/latest/)
- [Unicode Normalization](https://www.unicode.org/reports/tr15/)
- [Unicode Text Segmentation](https://www.unicode.org/reports/tr29/)
- [WHATWG Encoding](https://encoding.spec.whatwg.org/)
