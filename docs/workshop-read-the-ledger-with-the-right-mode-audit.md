# 台帳の名前と中身を確かめ、必要な操作で開く

CS2023 の OS-Files を扱う。名前が指すファイルには内容と管理情報がある。目的に応じた開き方でファイルを読むだけか、以前の記録に加えるか、内容を作り直すかを決める。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ファイルの実験 | 直接 | Windowsの一時ファイルで同一ファイルの名前変更により識別子、時刻、大きさが変わらないことを確認。rbでAB、abでABCDE、wbでZ、既存名のxbでFileExistsErrorを照合する。 |
| 操作を選ぶ | 代替 | 内容、メタデータ、参照、操作のモードを区別し、既存の内容を守る操作を選ぶ。 |

実験はローカルのWindowsのファイルシステムとPythonの例。すべての形式で同一のメタデータを持つとは限らない。実際の永続性や自由記述での実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python open](https://docs.python.org/3/library/functions.html#open)
- [Python os.stat](https://docs.python.org/3/library/os.html#os.stat)
- [Microsoft File Information](https://learn.microsoft.com/en-us/windows/win32/fileio/file-information)
