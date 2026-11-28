# 箱を分ける各段の手間が分かりました

CS2023 の AL-Complexity を扱う。漸化式の境界と再帰木の各段をつなげて成長を判断した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 再帰木と漸化式の展開 | 固定例 | T(1)=1、二等分の固定例。四例の Θ は log n、n log n、n²、n。最後の例では f(n)=n が n^(log₂1)=1 より多項式分大きく a f(n/b) ≤ c f(n) を c=1/2 で満たす。 |

固定の漸化式による選択式の代替。任意の再帰の漸化式の導出や定理の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
