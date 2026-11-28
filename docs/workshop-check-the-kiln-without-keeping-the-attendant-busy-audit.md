# 装置が使えるまで、期限を守って待てました

CS2023 の PDC-Coordination を扱う。繰り返し確認する間隔を調整し、通知と依頼の期限を適切に扱った。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定時刻の照合 | 直接 | 最初の刻み0から、間隔1、2、4で1、3、7と進む。期限6は7より前。通知後の条件再確認は既存の条件同期教材と照合した。 |

固定の待機時刻と通知。複数要求のジッター、任意の連続失敗、OSの待機、ネットワークの遅延や実時間の負担は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft condition variable](https://eel.is/c++draft/thread.condition.condvar)
- [AWS Builders' Library Timeouts retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
