# 呪文の枝を組んで意味を確かめる

CS2023 の FPL-Abstraction、FPL-Syntax、FPL-Translation を扱う。局所的な式の文法を作る札を選び、左端・右端導出、具体構文木と抽象構文木、型確認と評価を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 解析木と曖昧性 | 8-3-2の左結合と右結合で3と7、2+3*4の二つの木で14と20。左端・右端導出が同じ木を与える例も見る | Cornell Context-Free Grammars、固定の木の評価 |
| BNFと拡張BNF | 項と因子に役割を割り当てて優先順位を表す。反復で列を指定した場合の左累積を確かめる | Cornell Context-Free Grammars、再帰下降の固定実装 |
| 構文と意味 | 構文解析と型検査を実行し、空の右辺・真偽値との減算・ゼロ除算・正常値を照合する | 教材の整数・真偽値の規則、Python構文資料で算術の例を照合 |

選んだ規則と構文木の違いが結果に与える影響を、固定された式で評価する。文法の自由記述、任意の文法の曖昧性の証明、実在言語の構文全体、独自の型検査器の実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 4120 Context-Free Grammars](https://courses.cs.cornell.edu/courses/cs4120/2026sp/notes.html?id=grammars)
- [Python Language Reference Operator precedence](https://docs.python.org/3/reference/expressions.html#operator-precedence)
