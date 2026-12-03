# 数を変えずに別の札へ写そう

CS2023 の AR-Representation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 基数 | 181を二進・十進・十六進へ変換し、桁の重みから合計を照合する。 |
| 拡張 | D2 を符号なしと二の補数で読み、左八ビットの埋め方で値を保つ場合と変わる場合を試す。 |
| 異なる表現を移す | DataView でビット列を貼り付けた結果と、固定小数点を3.25へ読み戻してbinary32にした結果を比べる。 |
| 丸めと範囲 | 3.75の最近接丸めと切り捨て、13.25の範囲外と幅を広げた表現を比べる。 |

既存の Python の整数バイト解釈と struct による独立検証を参照。指定した値、丸め、形式の例で、任意の変換アルゴリズムや自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle IEEE Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_math.html)
- [MathWorks Scaling, Range, and Precision](https://www.mathworks.com/help/fixedpoint/ug/scaling.html)
