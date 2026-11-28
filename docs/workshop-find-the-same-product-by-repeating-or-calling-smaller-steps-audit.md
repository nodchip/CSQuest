# 二つのやり方で、同じ積を求められました

CS2023 の AL-Strategies を扱う。二つの方法の停止条件と途中に持つ値を調べ、同じ結果を求めた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定範囲での実行 | 代替 | Pythonで反復、再帰、math.factorialを0〜14で比較一致。4の例は24。呼出しの追加状態は実装に依存。 |

小さな非負整数の例。任意の再帰や反復への変換、実際のスタックの大きさ、末尾最適化、自由な説明や実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python math factorial](https://docs.python.org/3/library/math.html#math.factorial)
- [Python recursion limit](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit)
