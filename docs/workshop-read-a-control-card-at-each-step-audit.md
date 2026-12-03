# 刻ごとの合図で石に答えを残そう

CS2023 の AR-Organization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 中間と結果 | 既存の controlExpected と controlState で7+3、7−3を一刻・二刻動かす。 |
| 札の順 | 0・1と2・3を順に選ぶ。合わない札では数を書き換えない。 |
| 等価性 | 固定回路と制御語の表で二刻の信号と同じ結果、未対応の入力で書かないことを比べる。 |
| 変更後 | 最初の操作が違う場合、二刻目で書かない場合、正しく書く場合の結果を比べる。 |

既存のYoWASP YosysのSAT検証を参照した二刻の有限例。実機の書換え、条件付き制御、任意の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gordon College Control Unit](https://www.cs.gordon.edu/courses/cs222/lectures/control.html)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
