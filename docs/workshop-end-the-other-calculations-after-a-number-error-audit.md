# 材料を分けられないときは帳場を止める

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

北の12束を3箱と0箱で分け、等分できる荷と出荷見合わせを確かめる。西と東の量りを別々に返し、片づけ中の報告と完了後の報告を比べる。離れた帳場については締め切り時点の未着と、遅れて届く返事と、失敗の連絡を区別する。固定の活動であり、分散障害の診断や実装は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Python asyncio.TaskGroup | 代替 | 二つの活動が待機を始めてから整数のゼロ除算を発生させた。兄弟活動が取り消され、両方の finally の片づけ後、ZeroDivisionError をグループで捕捉した。 |

固定のPython実行およびゲーム内の期限模型。複数マシンの障害検出や投票、応答を取り消せない活動、実コード、任意の例外処理は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python asyncio.TaskGroup](https://docs.python.org/3/library/asyncio-task.html#task-groups)
