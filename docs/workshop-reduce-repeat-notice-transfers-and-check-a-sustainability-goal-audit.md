# 新しい絵札だけを港から送ろう

CS2023 の SPD-SEP/Web を扱う。

## 検証の根拠

- 同じ千回の要求で、全文を送る場合と、未変更なら確認だけ返す場合の転送量を計算する。変更頻度の違いも試す。
- 細い通信経路と切断で、手元の版と更新済みの版を区別し、案内の到達を確認する。

転送の模型。実設備の電力や排出、国連目標への実際の寄与は計測しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [United Nations Sustainable Development Goals](https://sdgs.un.org/goals)
