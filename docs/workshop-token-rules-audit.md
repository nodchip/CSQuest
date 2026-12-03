# 巻物の文字を読める札に分ける

文字の間隔や数字をまとめる決まり、同じ印を繰り返す場合を選び、札になったものと、棚に書けた数を別々に見る。

[ブラウザーの再確認](../scripts/workshop-token-rules.playwright.js)では幅213・390・1200・1280pxで空白の有無、数字を一桁ずつ読む場合、文の並びと未知の文字で止まる場合を試す。途中の保存から再開し、結末と専用の絵を確認する。

CS2023 の FPL-Abstraction と FPL-Syntax を扱う。巻物の最長一致、字母とトークンの区別、文を受理する順序、正規な繰返しと文脈自由文法の入れ子を試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 正規表現の規則 | ^[a-z]+、^[0-9]+、^=で札を作る。ifxとif xを区別 | Cornell Lexical Analysis、固定の字句仕様 |
| 文と結果 | 英字と数字・区切り・予約語。x==12とx=12@で構文と字句のエラーを比べる | Cornell Context-Free Grammars、固定の構文仕様 |
| 正規と文脈自由 | 平らな括弧の右線形規則 R→(T｜ε、T→)R と、入れ子の S→(S)S｜ε を比較 | Cornell Context-Free Grammars、既存 parserStep |

英小文字・数字・等号・括弧の固定例の札選びを評価する。任意の正規表現・文法の自由記述、Unicodeトークン、文法の非正規性の証明、実言語の字句解析器の実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 4120 Automating Lexical Analysis](https://courses.cs.cornell.edu/courses/cs4120/2026sp/notes.html?id=leximpl)
- [Cornell CS 4120 Lexical Analysis and Regular Expressions](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes.html?id=lexing)
- [Cornell CS 4120 Context-Free Grammars](https://courses.cs.cornell.edu/courses/cs4120/2026sp/notes.html?id=grammars)
