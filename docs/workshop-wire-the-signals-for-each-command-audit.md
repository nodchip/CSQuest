# 命令の番号で、計算機の信号を切り替える

CS2023 の AR-Organization を扱う。命令の操作欄や現在の状態から、値が通る経路、読み書きの許可、次に使うPCを決める信号を作る。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定回路の信号 | 直接 | YoWASP YosysのSATで3ビット操作番号8通りを検証し、7ビット制御語42,43,57,49,60,00,00,00（16進）を確認。 |
| 制御と状態の選択 | 代替 | 制御語で同じ演算経路を切り替え、分岐には指示と比較条件の両方を使い、未対応の操作は書き込みを許可しない。 |

3ビットの模型の固定デコードと制御信号。実ISAの非同期入力・例外、タイミング・実機、一般の制御回路の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
