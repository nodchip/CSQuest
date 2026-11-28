# 語をつなぐ規則から、文の形を調べられました

CS2023 の AI-NLP を扱う。一語から全体へ表を埋め、決まった読み方と重みを使う読み方を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 三語の文を表で解析 | 固定例と説明の代替 | NP→travelers または maps、V→read、VP→V NP、S→NP VP。区間2〜3のVPと区間1のNPからSを作る。確率の有無だけで曖昧性は決まらない。 |

固定の文法と三語の例。任意の文法の変換、実言語の解析器、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-NLP 対応表](coverage-ai-nlp.md)
