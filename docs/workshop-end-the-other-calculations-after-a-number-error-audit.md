# 計算の失敗を伝え、残る作業を安全に終えられました

CS2023 の PDC-Coordination を扱う。数値例外を共有し、他の作業の中止と片づけを待つ手順を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Python asyncio.TaskGroup | 代替 | 二つの活動が待機を始めてから整数のゼロ除算を発生させた。兄弟活動が取り消され、両方の finally の片づけ後、ZeroDivisionError をグループで捕捉した。 |

固定のPython実行およびゲーム内の期限模型。複数マシンの障害検出や投票、応答を取り消せない活動、実コード、任意の例外処理は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python asyncio.TaskGroup](https://docs.python.org/3/library/asyncio-task.html#task-groups)
