# 水門に合う目盛り板を探そう

CS2023 の AR-Representation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 目盛りと両端 | 8・16ビット、下位4・6・8ビットを選ぶ形式で、刻みと範囲を計算する。 |
| 丸め | 既存 fixedPointEncode で 1.3 と正負の中間を試し、近い値・中間偶数で読み戻した差を求める。 |
| 丸め後に範囲を確認 | 正の境界と負の境界で、記録できる例と拒否する例を確かめる。 |
| 条件 | −3から3と刻み0.02以下の条件を同時に検査する。 |

丸めの根拠は、Python Decimal で候補の十進入力を改めて照合した結果。任意の基数、倍率、飽和などの方式や実機の演算性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MathWorks Scaling, Range, and Precision](https://www.mathworks.com/help/fixedpoint/ug/scaling.html)
