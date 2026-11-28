# 計算を進める刻ごとに、制御の札を読む

CS2023 の AR-Organization を扱う。同じ命令を固定回路の信号とマイクロプログラムの制御語で実現し、順序と状態を照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 制御信号の等価性 | 直接 | 独立して記述した固定回路と4ビットの制御語表の出力をYoWASP Yosysで全操作番号と刻の組合せに対しSAT検証。既存のゲームモデルで7+3=10と7−3=4を照合。 |
| 制御語の並び | 代替 | 加算と減算の入口、演算の選択、ラッチと書込み、次の語を選択し、制御器の変更時の検査を比較。 |

固定の操作と二刻の模型。条件付きマイクロ制御の実機、マイクロコードの書換え、任意の制御器の設計、自由なプログラミングは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gordon College Control Unit](https://www.cs.gordon.edu/courses/cs222/lectures/control.html)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
