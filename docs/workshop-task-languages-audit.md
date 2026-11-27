# 仕事に合う指示の書き方を選ぶ

CS2023 の FPL-Constructs を扱う。台帳、分析、機器、時刻、回路に合う指示を選ぼう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 台帳と分析 | SQLの結果L2、L1。Rの列は切片・風・大きさ | Python SQLiteとWebRで実行 |
| 機器 | 明るさを読み、境界で点灯出力を切り替える | ArduinoのC++のAPIに対応する模型 |
| 同期と回路 | 前の刻を使う出力、二値を組み合わせる回路 | Lustreの同期処理と組合せ回路の模型 |

SQLとRの指定は実行した。他は固定の模型で、実機での確認、同期言語の処理系、回路合成、自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite SELECT](https://sqlite.org/lang_select.html)
- [WebR](https://docs.r-wasm.org/webr/latest/)
- [Arduino Language Reference](https://docs.arduino.cc/language-reference/)
- [Lustre V6](https://www-verimag.imag.fr/DIST-TOOLS/SYNCHRONE/lustre-v6/)
