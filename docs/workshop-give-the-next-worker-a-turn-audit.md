# 鍵と作業台の順番を決める

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 鍵の持ち合い | 既存の二資源模型を一手ずつ動かし、一人が待っている状態から、赤と青を別々に持つ二人が互いの鍵を待つ状態へ進める。 |
| 借り方 | 赤から借りる順番をそろえる場合と、両方そろったときだけ借りる場合を動かし、先に借りた職人が返してから二人目も完了することを確かめる。 |
| 手紙と修理 | 既存の優先度模型で固定とエージングを各5刻動かす。固定では修理が進まず、待つほど優先すると修理は3刻目に終わり手紙が一通残る。 |
| 棚と貸出の待ち | 毎刻一件の新着がある模型で、近い棚を優先する場合と長い待ちに期限を設ける場合、道具を新着順に渡す場合と先着順に渡す場合を比較する。 |

有限の順序と5刻の模型での比較。特定のOSのスケジューラ、装置やセマフォの実装、一般の負荷で待ち時間の上限を証明することは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Common Concurrency Problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)
- [OSTEP Scheduling Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf)
