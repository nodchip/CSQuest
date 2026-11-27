# 返信が届かなくても荷物は一度だけ予約する

CS2023 の FPL-Parallel を扱う。アクターの所有する状態、容量1のチャネルと応答の番号を使い、返信の損失後の再送を一度だけ実行する規則を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 受信箱と容量 | 一通が待機すると次は先の受信後まで待つ。受付が一つずつ扱う | Python asyncio.Queue(1) と一つの処理の実行 |
| 再送と更新 | 41の最初の受理で残り1。再送は前の返信だけ。新しい42で残り0 | 同じ番号を二回送る Python の実行例 |
| 返信の対応 | 番号から確認済みの依頼を識別し、返信のない依頼は保留 | 固定の番号の三つの記録を照合 |

一つのアクター、同じ内容を持つ同じ番号の再送、処理中の状態を保持できる固定例。再起動時の耐久性、任意の通信の再送と信頼性、他のチャネルの順序や実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python asyncio Queues](https://docs.python.org/3/library/asyncio-queue.html)
- [Erlang Processes](https://www.erlang.org/doc/system/ref_man_processes.html)
