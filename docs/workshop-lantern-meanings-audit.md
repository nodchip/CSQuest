# 油の数に合わせて、灯をともす巻物を整えよう

CS2023 の FPL-Abstraction を扱う。

## 検証の根拠

既存の意味関数と実行関数を使い、枝を入れ替えると結果が変わること、条件前後で残る数、同じ数で終わる場合の通知列を専門用語の手前で検証する。任意の言語の意味の設計や証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations Small-step Operational Semantics](https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html)
- [Software Foundations Hoare Logic](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html)
- [Pfenning Resource Semantics](https://www.cs.cmu.edu/~fp/courses/15836-f23/lectures/19-resource.pdf)
- [Pfenning The Pi-Calculus](https://www.cs.cmu.edu/~fp/courses/15312-f02/handouts/24-picalc.pdf)
