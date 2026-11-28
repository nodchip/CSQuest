# 配達の仕事に合う言葉と、動く決まりを作る

CS2023 の FPL-Design を扱う。配達の要求から、小さな言語の文法と実行規則を選び、適合する文、品違い、構文違いを試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 領域の要件 | 品と行き先を短く示し、動き四つを共用 | 既存の配達の模型を再利用 |
| 構文と意味 | 決めた順序で読み、四つの動きを順に実行 | 小さな構文解析と、固定の実行規則をゲームで実行 |
| 評価 | 正しい札、順番違い、文法は合うが要求と品が違う札 | 同じ依頼と照合 |

二種類の品と村、固定の文法と実行規則を扱う。任意の配達条件、実言語の仕様全体、自由な文法や実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Research, external domain-specific language](https://research.ibm.com/publications/software-design-using-uml-for-empowering-end-users-with-an-external-domain-specific-language)
- [Software Foundations, Smallstep](https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html)
