# 分かれ道の決まりから最初の数を探そう

CS2023 の FPL-Formalism を扱う。

## 検証の根拠

入力0〜8を通る条件で分け、候補を列挙して答えの条件と重ねる。見つかった入力と境目を実行し、探索途中と全数検査後で結論を区別する。任意の SMT 探索や自由な制約は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Z3 Guide](https://microsoft.github.io/z3guide/)
- [Software Foundations, Smallstep](https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html)
