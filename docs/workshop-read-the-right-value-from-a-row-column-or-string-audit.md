# 数の表と名前の列を、正しい位置から読めました

CS2023 の AL-Foundational を扱う。何を一つの値と数えるかを決め、表の同じ値を二つの置き方で読み取った。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| JavaScriptでの実行 | 直接 | Intl.Segmenter と Array.from と文字列lengthで、同じ文字列の5符号単位・4コードポイント・3書記素を確認。Int16Arrayの行/列優先で同じ値4を取得した。 |

固定の文字列・2次元の表。一般の文字列比較・言語の配列実装、キャッシュ、追加の次元や任意のコードの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Unicode Text Segmentation](https://www.unicode.org/reports/tr29/)
- [ECMAScript Segmenter](https://tc39.es/ecma402/#segmenter-objects)
