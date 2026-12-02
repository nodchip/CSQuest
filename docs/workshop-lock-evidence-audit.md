# 二人で使う帳面の鍵と合図を確かめよう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

四つの同一場所へのアクセスについて既存のロック集合モデルを実行する。書込み、送信、受信と読取りの順を変え、合図を待った読取りとそれより先の読取りを比較する。宣言された鍵の有無を調べる検査を分けて扱う。Eraser の全規則や任意の同期の安全性は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Eraser の論文](https://web.stanford.edu/class/cs240/readings/eraser.pdf)
- [Clang Thread Safety Analysis](https://clang.llvm.org/docs/ThreadSafetyAnalysis.html)
