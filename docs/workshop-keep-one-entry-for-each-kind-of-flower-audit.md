# 東と西で見つけた花を種類ごとに分ける

CS2023 の AL-Foundational を扱う。

## 検証の根拠

見つけた本数を増やしても、同じ種類を二度登録しない。二つの庭から積、差、和集合を求める。有限候補に対応した印の領域と、実際に見つかった名前を持つ記録を比較する。ゲームでは印の位置と札の件数を示し、汎用実装のバイト数や実行時間は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定集合とビットの照合 | 直接 | PythonでA/C/EとB/C/Eの和A/B/C/E、積C/E、差A。Aを最下位にして表すと21と22、ANDは20。 |

五要素の有限集合。数学的な集合一般、無限集合、任意の方法の時間費用、言語の集合ライブラリー全体やコード作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Set objects](https://tc39.es/ecma262/multipage/keyed-collections.html#sec-set-objects)
