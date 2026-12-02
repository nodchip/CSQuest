# 札の何番目に探しているものがあるか調べる

CS2023 の AL-Foundational を扱う。

## 検証の根拠

同じ二番目から数の6と品名の布袋をそれぞれ読む。A、四つ葉、結合するアクセント付きeについて、UTF-16符号単位、コードポイント、書記素クラスタの件数を照合する。二行目一列目が行優先では四番目、列優先では二番目に来ることを確かめる。固定の表と一つの文字列の模型で、任意の多次元配置や言語一般の文字処理を評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| JavaScriptでの実行 | 直接 | Intl.Segmenter と Array.from と文字列lengthで、同じ文字列の5符号単位・4コードポイント・3書記素を確認。Int16Arrayの行/列優先で同じ値4を取得した。 |

固定の文字列・2次元の表。一般の文字列比較・言語の配列実装、キャッシュ、追加の次元や任意のコードの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Unicode Text Segmentation](https://www.unicode.org/reports/tr29/)
- [ECMAScript Segmenter](https://tc39.es/ecma402/#segmenter-objects)
