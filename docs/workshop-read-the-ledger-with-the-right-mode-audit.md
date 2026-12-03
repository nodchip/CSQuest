# 前の記録を残して台帳を開こう

CS2023 の OS-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 名札と本文 | 読み始めて一行進め、名前を替えても同じ印、本文、読取り位置が残ることを確かめる。 |
| 開き方 | 読取り、追記、切り詰め、新規作成を同じ初期状態から試し、開いた直後と作業後の本文を示す。 |
| 読み返す | 名前を替え、一行ずつ読む。追記では本文を残し、切り詰めと書込みでは消えることを記す。Windows 上で Python のモードと実際の変化を照合した。 |
| 目的と操作 | 読取り、追記、存在しない名前での新規作成から、それぞれ依頼に沿って開き、閉じるまでを試す。 |

識別子と操作の結果を限られた状態で扱う。書込みの競合、実機での永続化や例外処理の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python open](https://docs.python.org/3/library/functions.html#open)
- [Python os.stat](https://docs.python.org/3/library/os.html#os.stat)
- [Microsoft File Information](https://learn.microsoft.com/en-us/windows/win32/fileio/file-information)
