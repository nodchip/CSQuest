# 門が閉まった知らせを、掲示と帳面へ届けよう

CS2023 の SE-Design を扱う。

## 検証の根拠

EventTargetに登録した独立した二つの受け手へ実際にイベントを発行する。離席した時間の控えを別にモデル化し、後から知らせが届くための条件を示す。実ネットワークの配送や可用性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SE-Design 対応表](coverage-se-design.md)
