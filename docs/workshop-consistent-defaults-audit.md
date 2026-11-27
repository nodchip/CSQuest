# 操作の組合せと、省略したときの動きを決める

CS2023 の FPL-Pragmatics を扱う。表示順と記録方法を工房の条件に合わせて選ぼう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 直交性 | 四つの組合せを列挙 | JavaScriptで実行 |
| 既定値 | 省略、片方、両方を指定 | JavaScriptの分割代入の既定値 |
| 評価 | 動く組、省略時の動き、実測が必要な項目を区別 | 固定の同じ条件で両案を照合 |

二種類の指定と小さな設計の比較。設計全般や実際の利用者・実行時間の測定、自由な議論は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript binding patterns](https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-destructuring-binding-patterns)
