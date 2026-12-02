# 二人で赤と青の鍵を使う

CS2023 の PDC-Communication を扱う。

## 検証の根拠

二人分の保持鍵と次に取る鍵を記録し、逆の順で一つずつ取り合う場合と、共通順で進める場合を比較する。同じ順でも動き始める人によって、誰が待つかが変わる。実行時の任意のスケジュールや公平性の証明は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二人のロックの状態探索 | 代替 | Pythonで全到達状態を検査。共通順は16状態で未完了の終端がなく、逆順は19状態に互いの鍵だけを待つ終端が1つあった。 |

二人と二つのロックの固定例。任意のプログラムの証明、実装、例外、安全性、待ちの長さ、公平性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux lockdep design](https://docs.kernel.org/locking/lockdep-design.html)
