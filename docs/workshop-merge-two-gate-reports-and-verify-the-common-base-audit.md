# 二人の門番が直した札を、一枚にまとめよう

CS2023 の SE-Teamwork を扱う。

## 検証の根拠

同じ元の札に対する二つの変更を行単位で比較する。片側だけが修正した行は残り、両側が違う内容を記した行では門番の確認を求める。以前は独立した一時リポジトリーの Git 2.56.0.windows.4 で西門の行の競合と共通祖先・双方の版・２親を確認した。ゲームはその例をもとにした二行の模型で、実物のコマンド入力や任意の競合解決は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Git: Basic Branching and Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
