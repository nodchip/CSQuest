# 門の条件を、対象に合う論理の札にできました

CS2023 の AI-LRR を扱う。論理式の対象と範囲を見分け、元の条件を保つ節の形を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 意味を保つ節への変換 | 固定例と翻訳の代替 | P→(Q∧R) は (¬P∨Q)∧(¬P∨R)。全称だけの (Door∧Closed)→Locked は ¬Door∨¬Closed∨Locked。節変数を全称とする約束で扱う。 |

固定された自然言語と二つの式による代替。複数の量化を持つ任意の式やスコーレム化、論理式の自由な記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-LRR 対応表](coverage-ai-lrr.md)
