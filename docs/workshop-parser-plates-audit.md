# 規則の札から読み取り機を組み立てる

CS2023 の FPL-Syntax を扱う。実際の正規表現仕様から字句解析器を作り、文法札からLLの表を生成・再生成し、衝突と構文結果を別々に確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 字句の生成 | setとsetupで、最長一致と長さが同じときの宣言順を確かめる | Cornell Automating Lexical Analysis、正規表現を組み立てる固定実装 |
| LL表の生成 | FIRSTとFOLLOWから実際にセルを作る。WORDのセルの衝突を、共通の先頭をくくって解消 | Cornell Constructing the PPT、createPredictionTable |
| 再生成と併用 | 値が必須ならTailの空規則だけを外す。字句エラー、構文エラー、表の衝突の各行を比較 | 先読み表から動く固定の字句・構文解析器 |

同じ道具で規則候補を選んで解析器を生成する。lex・Bisonなどの外部ツールによる独立開発、任意の正規表現と文法の自由記述、DFA変換やLR表の実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 4120 Automating Lexical Analysis](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes.html?id=leximpl)
- [Cornell CS 4120 Parsing notes](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes/)
