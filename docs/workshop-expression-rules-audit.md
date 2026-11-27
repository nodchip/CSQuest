# 計算のまとまりと、値を作る順番を調べる

CS2023 の FPL-Pragmatics を扱う。括弧と記録を使い、答えや順番が変わる理由を調べよう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 優先順位 | 括弧で14と20を比較 | JavaScriptで両方を実行 |
| 結合性 | 引き算の括弧で1と3を比較 | 左と右の例を実行 |
| 評価順 | 値に触れる順が2、3、4。在庫を読む順で−1と0 | JavaScriptで呼出しの記録と順を変えた式を実行 |

固定の式を用いる代替評価。任意の言語規則と副作用、自由なプログラムの記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript multiplicative operators](https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html#sec-multiplicative-operators)
