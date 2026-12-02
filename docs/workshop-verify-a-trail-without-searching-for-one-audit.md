# 地図の門を一度ずつ回れるか確かめよう

CS2023 の AL-Complexity を扱う。候補の検証、解の有無を判定する仕事、別の問題からの帰着の条件を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 門を巡る順と変換 | 固定例 | 四門の候補で証拠を確認し、多項式時間の判定と多項式時間での証拠検証、帰着の向きを判別する。 |

固定例の選択式による代替。自由な説明、P対NPの証明、任意のグラフの解法設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [Clay Mathematics Institute の P vs NP](https://www.claymath.org/millennium/p-vs-np/)
- [Stephen Cook の公式解説](https://www.claymath.org/library/monographs/MPPc.pdf)

## 操作型での確認

候補の重複と地図の辺を検証する。24順の列挙と1順の検証を比較し、道を閉じたときに結論がどう変わるか確かめる。多項式時間帰着と判定法の両方を仮定した場合を後半で扱う。[Clay Mathematics InstituteのP対NP解説](https://www.claymath.org/millennium/p-vs-np/)
