# 明るさを満たす種を規則から見つける

CS2023 の FPL-Functional を扱う。二つの種の等式から値を計算し、狭義化による変数の探索、別の束縛までの待機、式の値による単一化を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 等式論理と狭義化 | 二つの構成子に対して関数の等式を定め、未知のSを合わせて0、1、2の条件を検証 | Hanus From Logic to Functional Logic Programs、固定の書換え |
| 待機 | Sが不明なら待つ。Wet、Dryの値が別から来たときは条件成立と不成立を区別 | Curry Tutorial Variables、固定の束縛の模型 |
| 意味的単一化 | glow(Wet)と2を値へ評価して一致、Dryと2は不一致 | Hanus の =:= の説明、固定の評価 |

Curryの概念を示す二つの構成子の模型。完全なCurry処理系、一般の単一化アルゴリズム、停止しない式や評価戦略全体の証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Curry Tutorial Variables](https://www.curry-lang.org/docs/tutorial/html/curry-tutorial.Ch3.S14.html)
- [Hanus From Logic to Functional Logic Programs](https://www.cambridge.org/core/journals/theory-and-practice-of-logic-programming/article/from-logic-to-functional-logic-programs/AB29BDA26F960E605C4B6C74384ADD21)
