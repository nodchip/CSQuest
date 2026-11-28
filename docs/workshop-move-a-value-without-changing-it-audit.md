# 数字の書き方を変えて値を渡す

CS2023 の AR-Representation を扱う。ビット列や文字列を元の規則で値に戻し、先の形式の規則で変換する。同じ値を表せない場合は、丸めで変わる量と範囲外の扱いを確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 基数、符号と形式の変換 | 代替 | 二進・十進・十六進の桁、D2の符号有無、3.25の二形式、丸めと範囲外を例に選択。Pythonの整数バイト解釈とstruct、JS DataViewで独立に確認。 |

指定した値と8・16・32ビット形式を扱う。任意の数値の変換、基数変換のアルゴリズム設計、任意の丸めや例外処理、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle IEEE Arithmetic](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_math.html)
- [MathWorks Scaling, Range, and Precision](https://www.mathworks.com/help/fixedpoint/ug/scaling.html)
