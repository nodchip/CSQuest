# 命令にかかった刻を数え、二台の速さを比べる

CS2023 の AR-Organization を扱う。命令の種類ごとの内訳と、記憶や分岐で増えた刻を含めて平均CPIを算出する。完了時間にはクロック周期を含めて比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 平均CPIと完了時間 | 代替 | Python Decimalの独立計算でAは基本140＋追加68、CPI2.08、166.4ns。Bは基本150＋追加32、CPI1.82、182.0ns。選択式で重み付けと待ちを照合。 |

待ちが重ならず処理数が既知の模型。実性能カウンターやキャッシュの計測、重なる停止や可変周波数、数式の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 CPI and Instruction-Level Parallelism](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c21/c21s1/)
