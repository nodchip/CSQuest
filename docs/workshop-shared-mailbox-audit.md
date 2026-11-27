# 送る仕事と読む仕事で同じ箱を使う

CS2023 の FPL-Functional を扱う。容量2の待ち付きFIFOで、逐次の送受信、満杯待ち、別の受け手の実行、再開を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 容量と再開 | 先にAとBを入れ、Cは待つ。Aを取り出したときにCを入れ、受信A、B、Cを確認 | Python asyncio.Queue、固定の実行とゲームの模型 |
| 一つの仕事と二つの仕事 | 一人で一件ずつ交互に処理、まとめて送って待機、送り手と受け手が並行する場合を比較 | 固定の逐次・並行の予定 |
| 満杯と空 | putは満杯時、getは空の時にawaitする。空へDを入れた時の再開もPythonで確認 | Python asyncio.Queueの固定実行 |

送り手一つと受け手一つの固定順の比較を使う。実稼働のスレッドや並行時の全順序、待ちの飢餓や公平性、多数の送受信の自由なコード設計は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python asyncio Queues](https://docs.python.org/3/library/asyncio-queue.html)
