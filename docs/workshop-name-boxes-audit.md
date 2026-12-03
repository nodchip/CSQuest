# 名前の札をたどり、黒板へ数を書く

「灯」と「しるし」の札をたどり、机によって参照する板が違うことと、同じ板に別の札をつけた場合の書き替えを試す。

CS2023 の FPL-Abstraction と FPL-Semantics を扱う。入れ子の環境をたどって場所と値を取り出し、別名、名前の隠蔽、変更できない場所、値だけを作る式を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 環境とストア | 場所Aを共有するxとy、内側でxが指すBを比較。環境とストアを順にたどる | Cornell Nuprl Metalanguage、固定の環境とストア |
| 左辺・右辺 | 加算の結果はこの模型の代入先にならず、limitの場所Cも変更不可。C11で6例をClangによって確認 | WG14 N1570 §6.3.2.1・§6.5.16 |
| 右を読んで左に書く | 二つの代入でAを10、次にBを11に変更し、別名と名前の隠蔽を区別 | 固定の場所解決と代入の実行 |

固定の環境の優先順、ストアの場所、変更を追う。C、Rust、その他の言語における場所式や寿命の全体系は評価対象外。不変の値を場所なしで環境に直接結びつける別の表現も可能。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Nuprl Metalanguage](https://nuprl-web.cs.cornell.edu/book/Metalanguage.html)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
- [Rust Reference Place Expressions and Value Expressions](https://doc.rust-lang.org/reference/expressions.html#place-expressions-and-value-expressions)
