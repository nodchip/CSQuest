# 荷を一つずつ運び、帳面の合計を守ろう

CS2023 の FPL-Formalism を扱う。

## 検証の根拠

固定の非負整数で、運搬の初期状態、一手の更新、終了を実行する。二重計上と、合計は合っても残りが減らない例を比較する。一般の不変条件や停止性の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Hoare Logic](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html)
- [Z3 Guide](https://microsoft.github.io/z3guide/)
