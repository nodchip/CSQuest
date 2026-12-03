# みんなで使う薬草倉庫を整えよう

CS2023 の SF-Design を扱う。

## 検証の根拠

同時の受取りと返事を区別して確認する。担当を順に操作し、返事の前に確定が必要なことを示す。通常・競合・中断・再起動・権限なしに既存の倉庫模型を使い、一つずつ条件を直す。受付と記録庫の処理の上限を切り替える。汎用の安全性証明や実際の倉庫運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CMU 15-413 Design and Quality Requirements](https://www.cs.cmu.edu/~schmerl/courses/15-413/deliverables.html)
