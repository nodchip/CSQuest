# 読み取りが止まる文法を組み直す

最初に数を読む決まりへ替え、巻物を通す。読み取れた印の数を確認してから、引き算の組み立て方を替えて結果を比べる。

[ブラウザーの再確認](../scripts/workshop-grammar-repair.playwright.js)では幅213・390・1200・1280pxで古い読み方と数を先に読む方法を試し、左右から引いたときの答えを比べる。途中の保存から再開し、結末と専用の絵を確認する。

CS2023 の FPL-Syntax を扱う。左再帰を取り除いた文法の導出、LL表、引き算の値を比較し、受理する列と意味を別に保つ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 言語を保つ変換 | E → E - num | num と E → num R、R → - num R | ε の生成する列を比べる | Cornell Fixing grammars to be LL(1)、既存の森の文庫 左再帰の依頼 |
| 解析できるか | 左再帰の先読み表の衝突と、先頭が残り続ける旧方式を、変換後の読み取り結果と比べる | 先読み表の生成と既存 parserTrace |
| 計算結果を保つ | 左へ値を累積した3と、組み立て順を変えた7を比較。別の変換である左因子分解は先行依頼で操作 | Cornell Fixing grammars to be LL(1)、依頼 workshop-parser-plates |

固定の直接左再帰を変換し、受理の境界と評価の値を確認する。間接左再帰を含む自由な文法の変換や、同値性の形式証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 4120 Parsing notes](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes/)
