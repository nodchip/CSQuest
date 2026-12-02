# 広場の掲示を点検してから貼り替えよう

CS2023 の FPL-Scripting を扱う。

## 検証の根拠

既存の帳面の解析で、欠けた入力、形式不正、空の入力、正常の入力を別々に実行する。掲示を替える操作では、失敗する帳面で最初の行を先に貼った場合と、最後まで点検してから貼る場合を比較する。既存の Python の一時ファイル例に対応し、同時更新、停電時の永続性、任意のコードの記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python Errors and Exceptions](https://docs.python.org/3/tutorial/errors.html)
- [Python pathlib](https://docs.python.org/3/library/pathlib.html)
