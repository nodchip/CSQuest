# 二つの伝言口を一人で見守る

CS2023 の PDC-Communication を扱う。

## 検証の根拠

通知があった西とまだ空の東を別々に操作し、札を該当する帳面へ記す。別の係が先に取得した後は、通知があっても一時的に空になる。非同期の結果を待つ間に独立した見出し書きを行い、実際の返事の到着後に結果を記す。ローカルソケットの既存検証と別に、ブラウザーでは固定の模型を動かす。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 複数のソケットを選ぶ固定例 | 直接 | Python select でAのみ読取り可能、1バイトを読んだ後の非ブロッキングで空、別の接続のY送信後はBのみ準備を確認。非同期完了は別の固定模型。 |

二つのローカルソケットの確認と固定の非同期模型。実アプリの多重化、通知のバッチ処理、再スケジュール、イベントループや性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python select](https://docs.python.org/3/library/select.html#select.select)
- [Windows I/O completion ports](https://learn.microsoft.com/en-us/windows/win32/fileio/i-o-completion-ports)
