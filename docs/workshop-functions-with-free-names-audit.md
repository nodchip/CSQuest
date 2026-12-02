# 工房の印と、外から来た印を混ぜずに渡そう

CS2023 の FPL-Formalism を扱う。

## 検証の根拠

置換を実行し、内側で使う名前を改名する場合と捕捉を起こす固定例を比較する。恒等関数を一度か二度適用する式を組み、二度適用する式を正規形まで進める。任意の式の作成や一般の正規化は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Simply Typed Lambda Calculus](https://softwarefoundations.cis.upenn.edu/plf-current/Stlc.html)
