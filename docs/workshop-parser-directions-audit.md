# 二台の読み取り機で同じ巻物を読む

CS2023 の FPL-Syntax を扱う。同じ規則のLL先読みとSLR解析を実際に走らせ、空規則、展開、照合とシフト・還元の位置を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| LL表 | SのFIRSTから ( と a、FOLLOWから ) と末尾で空規則を選ぶ | Cornell CS 4120 Constructing the PPT、生成した先読み表 |
| SLR表 | 状態と次に読む札から、(a) の移動と S → a、S → ( S ) の還元を実行 | Cornell CS 4120 LR(1) and LALR Parsing、固定のSLR表 |
| 二方式の受理 | 8種類の巻物でLLとSLRの受理が一致する。GLRが複数の経路を扱える点を説明 | Bison 3.8.1 Generalized LR Parsing、再生した解析列 |

一つの文法のLL表を生成し、用意したSLR表と固定入力を使って仕組みを評価する。汎用のLR表を自作すること、GLRを実装すること、別の文法がLLまたはLRのどのクラスに入るかを自由に証明することは評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 4120 Parsing notes](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes/)
- [Cornell CS 4120 LR(1) and LALR Parsing](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes.html?id=lr)
- [GNU Bison Generalized LR Parsing](https://www.gnu.org/software/bison/manual/bison.html#Generalized-LR-Parsing)
