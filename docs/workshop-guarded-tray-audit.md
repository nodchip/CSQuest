# 部品箱の鍵を二人で使おう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

共有の鍵と箱の状態を模型で進め、通知と鍵の解放を分ける。箱が空の通知と部品が入った通知のあとに、条件を取り直す。既存の Python スレッドの実験に対応し、実環境で起きるすべての組み合わせ、任意の同期コードや公平性の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python threading Thread objects](https://docs.python.org/3/library/threading.html#thread-objects)
- [Python threading Condition objects](https://docs.python.org/3/library/threading.html#condition-objects)
