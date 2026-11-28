# 二つの受け口から、届いた伝言を見分けられました

CS2023 の PDC-Communication を扱う。選べる通信路を区別し、準備ができた通知と操作の完了を読み分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 複数のソケットを選ぶ固定例 | 直接 | Python select でAのみ読取り可能、1バイトを読んだ後の非ブロッキングで空、別の接続のY送信後はBのみ準備を確認。非同期完了は別の固定模型。 |

二つのローカルソケットの確認と固定の非同期模型。実アプリの多重化、通知のバッチ処理、再スケジュール、イベントループや性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python select](https://docs.python.org/3/library/select.html#select.select)
- [Windows I/O completion ports](https://learn.microsoft.com/en-us/windows/win32/fileio/i-o-completion-ports)
