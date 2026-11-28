# 値を記す目盛りを選び直す

CS2023 の AR-Representation を扱う。固定小数点の総ビット数と小数の位置から表せる範囲と刻みを求め、丸めた値と元の値の差を調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 範囲と丸め | 直接 | 既存の固定小数点模型とPython Decimalの十進入力による独立した中間偶数確認。小数4/6/8ビットの目盛り、最大・最小、境界を照合。 |
| 記録の条件の分析 | 代替 | 三形式を比較し、指定の値域と許される刻みを両方満たす形式を選ぶ。 |

2の補数・二進の倍率・最近接中間偶数・範囲外拒否を使う。任意の基数やスケール、別の丸め・飽和、実機の演算性能、自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MathWorks Scaling, Range, and Precision](https://www.mathworks.com/help/fixedpoint/ug/scaling.html)
