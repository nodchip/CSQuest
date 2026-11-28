# 小さな値と大きな値を記録する

CS2023 の AR-Representation を扱う。同じ幅でも、表現方式で値の間隔や範囲は変わる。用途ごとに必要な精度と表現可能な範囲を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| binary32の実際の値 | 直接 | 既存のbinary32モデルをJavaScript DataViewとPython structで照合。0.1は3DCCCCCD、1と16の次の値は3F800001と41800001。 |
| 異なる表現の評価 | 代替 | 在庫の整数、代金の整数による固定尺度、狭い誤差を許す広い範囲の計測を対比し、選択理由を確かめる。 |

IEEE binary32の代表値の模型。丸め例外、すべての演算、任意の数値解析、金額の取引規則と丸め、自由な考察は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle IEEE Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_math.html)
- [MathWorks Scaling, Range, and Precision](https://www.mathworks.com/help/fixedpoint/ug/scaling.html)
