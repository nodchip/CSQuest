# 時計が何を測ったか確かめよう

CS2023 の SF-Evaluation を扱う。

## 検証の根拠

結果を捨てるか残すかを選び、計算が省かれる場合と時計の表示を照合する。測定の固定費、初回と繰り返し、時計の区間を変えて差を確かめる。元のClang 23.1.5のLLVM IR比較は解説に残す。模型の拍は実機の速度ではない。任意の計測コードや最適化を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
- [SPEC CPU2017 Run and Reporting Rules](https://www.spec.org/cpu2017/docs/runrules.html)
