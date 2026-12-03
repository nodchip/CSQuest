# 札を一刻で動かす台と二刻の台を比べよう

CS2023 の AR-Organization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 4ビットのデータパス | 読み、足し算、分岐、書込み、停止を一刻ずつ操作する。 |
| 二つの実装 | 6と13で一・二サイクルを動かし、出力と停止までの刻を比較する。 |
| 実時間 | 5×6、10×3.5、10×2の経過時間を比較し、Python Decimalで再確認した。 |
| 重なりと依存 | 独立した札と、先に計算した値を待つ札の開始時刻を比べる。 |

YoWASP Yosysで既存の二方式を検査した4ビットの固定例。タイミングの実測、任意の回路、例外や自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
