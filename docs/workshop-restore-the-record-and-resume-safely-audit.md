# 予約の台帳を戻し、水門を点検しよう

CS2023 の OS-Faults を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 予約の更新 | 中断の前後を替え、既存の原子的な更新の模型を空き4・予約0から実行。Windowsの別Pythonプロセスでも確定前4・0、確定後1・3、整合性okを再確認した。 |
| 水門を開ける条件 | 現場が未確認、舟がいる、通路が空いている場合に、水門を開けられるか確かめる。 |
| 見張り | 既存の模型で3刻と5刻を試し、完全な停止と4刻で進む正常な仕事を区別する。 |
| 再開の確認 | 台帳の照合と水門の現場確認の状態を別々に変え、どちらの仕事を再開できるか比べる。 |

一時データベースと架空の水門の模型。実際の装置の安全性、電源断時の永続性、個別の安全基準は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html)
- [Linux Watchdog API](https://docs.kernel.org/watchdog/watchdog-api.html)
