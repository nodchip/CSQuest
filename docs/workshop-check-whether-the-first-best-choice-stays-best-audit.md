# 先に選んだ札で仕事がうまくいくか試そう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 額面 | 最大を選ぶ規則と部分問題で最少枚数を求める規則を実際に動かす。 |
| 区間 | 開始・長さ・終了の規則で区間を並べ、採用した区間を確かめる。 |
| 交換 | 最初の区間を置き換えたときの後続区間を確認する。 |

固定例を使う。常に成立することの一般的証明や任意の実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Kleinberg and Tardos interval scheduling](https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf)
