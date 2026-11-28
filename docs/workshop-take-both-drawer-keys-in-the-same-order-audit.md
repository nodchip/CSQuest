# 二人とも鍵を取って作業を続けられました

CS2023 の PDC-Communication を扱う。循環して待つ状態と共通順の効果を比較し、待ち時間や公平さを別に扱った。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二人のロックの状態探索 | 代替 | Pythonで全到達状態を検査。共通順は16状態で未完了の終端がなく、逆順は19状態に互いの鍵だけを待つ終端が1つあった。 |

二人と二つのロックの固定例。任意のプログラムの証明、実装、例外、安全性、待ちの長さ、公平性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux lockdep design](https://docs.kernel.org/locking/lockdep-design.html)
