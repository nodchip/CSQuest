# 灯りの巻物が何をするか四つの見方で調べる

CS2023 の FPL-Abstraction と FPL-Semantics を扱う。条件と枝の抽象構文木を組み、実行ステップ、表示、前後条件、観測できる知らせの順を同じ小言語で比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 具体構文と抽象構文木 | 根・条件・真偽の枝を選んで木にする。算術の構文木は前の依頼でも扱う | [呪文の枝を組んで意味を確かめる](workshop-grammar-trees-audit.md) |
| 三つの意味論 | 一手ずつ実行し、独立に定義した入力から結果への関数を照合。前後の条件を分けて結果を推論する | Software Foundations Smallstep・Hoare、Pfenning Resource Semantics |
| 振る舞いの観測 | 油1で終わる二つの手順でも、観測する通知列で違いが分かる | Pfenning Pi-Calculus の観測の考え方、固定の通知列 |

整数の条件分岐一つと短い通知列に限定し、構文木を組み立てる順序札で作図を代替評価する。任意の言語のASTの自由な作図、意味関数や公理の設計、観測同値性の自由な証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations Small-step Operational Semantics](https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html)
- [Software Foundations Hoare Logic](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html)
- [Pfenning Resource Semantics](https://www.cs.cmu.edu/~fp/courses/15836-f23/lectures/19-resource.pdf)
- [Pfenning The Pi-Calculus](https://www.cs.cmu.edu/~fp/courses/15312-f02/handouts/24-picalc.pdf)
