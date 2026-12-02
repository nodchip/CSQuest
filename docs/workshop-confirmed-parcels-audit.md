# 荷物の予約を番号で確かめよう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

容量一の箱と、在庫を扱う受け付けの状態を進める。既存の受付モデルで番号を照合し、同じ予約の再送では在庫が変化しないこと、別番号では減ることを確かめる。応答の番号ごとに確認する。分散した処理環境の実装、クラッシュ後の永続性、一般の配信保証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python asyncio Queues](https://docs.python.org/3/library/asyncio-queue.html)
- [Erlang Processes](https://www.erlang.org/doc/system/ref_man_processes.html)
