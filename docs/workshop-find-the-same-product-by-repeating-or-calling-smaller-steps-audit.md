# 数を掛けた答えを二通りの台で確かめよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 反復 | 零、四、六を使い、積と更新の過程を計算。 |
| 呼出し | 基底までの待ちと、それぞれの戻り値を積み上げる。 |
| 比較 | 同じ答えと待っている記録の数で二方式を比べる。 |

呼出しの動作を模型で表現する。実言語のスタック容量、最適化と任意の再帰は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python math factorial](https://docs.python.org/3/library/math.html#math.factorial)
- [Python recursion limit](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit)
