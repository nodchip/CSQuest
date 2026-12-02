# 作業台を一人ずつ使えるようにしよう

CS2023 の FPL-Methodologies を扱う。

## 検証の根拠

既存の状態遷移と全状態の探索を再利用。初めの状態、許可、禁止する状態を分け、違反する操作列を再生する。実装の担当札と抽象状態を比較する。二人と一台の固定模型であり、公平性や実際の並行実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+ TLC](https://lamport.azurewebsites.net/tla/tlc.html)
- [TLC release](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4)
