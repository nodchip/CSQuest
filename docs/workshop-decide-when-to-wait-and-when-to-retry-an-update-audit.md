# 同じ帳面の変更で、待つ場合とやり直す場合を比べられました

CS2023 の PDC-Communication を扱う。競合の少ない場合と多い場合、待つ費用とやり直す費用を比較した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 競合の固定回数 | 代替 | 四人が毎回同じ版を読む場合、4+3+2+1=10試行、4成功、6再試行。独立した各キーの最初の成功と対照した。 |
| 一者の繰り返す拒否 | 代替 | BがAの読取りと確定の間に版を毎回進める三例をPythonで確認。条件を続けるとAの試行に同じ理由で拒否が残る。 |

毎回一人だけが成功する固定履歴。競合が確率で起こる実サービス、実際の待ち時間、負荷、一般の進行保証、制御のコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [etcd transactions and compares](https://etcd.io/docs/v3.6/learning/api/#transaction)
