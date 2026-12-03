# 倉庫と見張り台の帳面を付けよう

CS2023 の AR-Representation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 実際の丸め | DataView で数を binary32 に変換し、符号・指数・小数部と読み戻す値を求める。 |
| 値の間隔 | 既存の binary32 モデルで小数部を一つ進め、1と16付近の実際の差を比較する。 |
| 特別な値 | 三欄を変え、正負の零、非正規数、無限大、NaN になる条件を試す。 |
| 用途 | 整数、固定の小数単位、浮動小数点で実際に記録し直し、用途ごとの誤差の条件を検査する。 |

Python struct で再確認したのは 0.1 の3DCCCCCDと、1・16の次の値3F800001・41800001。金額の取引規則、すべての演算や例外、任意の数値解析は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle IEEE Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_math.html)
- [MathWorks Scaling, Range, and Precision](https://www.mathworks.com/help/fixedpoint/ug/scaling.html)
