# 仕上げの返事が届くまで確かめよう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

固定の停止、返信損失、遅延のデータで、同じ時刻に観測できるものを比べる。仕事を頼むメッセージと受け手の作業、循環して鍵を待つ状態、中止後の片付けを一つずつ進める。観測できる状態を限定した教材であり、実環境の終了検出、スナップショット、任意の停止判定を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CS2023 FPL Parallel](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG DOM AbortSignal](https://dom.spec.whatwg.org/#interface-abortsignal)
