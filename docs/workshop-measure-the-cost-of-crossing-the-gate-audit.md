# 砂時計で工房の待ち時間を測る

CS2023 の OS-Principles を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 窓口の往復 | 同じ量の写しに30刻、往復に2刻を使う模型。10往復で50刻、4往復で38刻を実行して比べる。 |
| 棚札を引き直す | 二人が交互に同じ番号の棚を引く。既存のTLB模型を一手ずつ動かし、交代ごとに札を消すと3回、持ち主の印を付けて残すと2回引き直す。 |
| 台の割り振り | 既存の二コア模型で、控えがある台を二人で待つと4刻、片方が控えのない台で同時に始めると3刻。開始と終了を仕事ごとに見る。 |
| 確認の費用 | 見張りが毎回確認する条件を保ったうえで、交代の頻度と一回の確認時間を別々に変える。Spectre対策との関係は解説で扱う。 |

刻数は模型の値。実際のCPUやOSでの時間や緩和策の効果は計測しない。特定の緩和策の選定や設定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Spectre mitigations](https://docs.kernel.org/admin-guide/hw-vuln/spectre.html)
- [Linux kernel cache and TLB flushing](https://docs.kernel.org/core-api/cachetlb.html)
