# 木の枝に名前の情報を渡して型を調べる

CS2023 の FPL-Semantics を扱う。宣言と式の構文に属性を付け、環境の継承、型の合成、依存順、宣言によって変わる結果を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 属性規則 | 宣言の環境を式に渡し、葉の属性と子の属性から足し算の型を求める | Cornell Attribute Grammars、固定木で属性を評価 |
| 三つの文脈 | 同じ構文をInt、Bool、宣言なしで調べ、型診断と名前の診断を区別する | 固定の環境と検査 |
| 依存順 | 名前の葉へ先に環境を渡す順を手順札で作り、子の属性を読んで親を調べる | 実際の継承と合成の記録 |

木の局所的な属性規則を選ぶ操作で、意味解析の記述を代替評価する。属性方程式の自由記述、任意の属性の循環検出、もっと複雑な文脈依存の解析は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Attribute Grammars](https://www.cs.cornell.edu/courses/cs412/2008sp/lectures/lec14.pdf)
