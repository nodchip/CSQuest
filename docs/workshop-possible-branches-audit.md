# 粉を分けられる荷車だけを通そう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

許可と注文の有無を同じ荷車に持たせ、入口と分け場を通す。四つの組を確認し、許可の検査を外したときの反例を入力と経路から作る。既存の固定例と同じ除算の条件を表す。任意のループ・並行処理の検証や自由な仕様は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Static Analyzer Checkers](https://clang.llvm.org/docs/analyzer/checkers.html#core-dividezero)
- [Clarke・Emerson の同期機構の設計と合成](https://www.cs.cmu.edu/~emc/papers/Conference%20Papers/Design%20and%20Synthesis%20of%20Synchronization%20Skeletons.pdf)
