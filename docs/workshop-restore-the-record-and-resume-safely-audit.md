# 記録を揃えて戻し、道具を動かせる状態を確かめる

CS2023 の OS-Faults を扱う。確定する記録を戻しても、危険のある実際の装置が正しく使えるとは限らない。保存される状態、監視の時間、再開する条件を仕事ごとに決める。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実データベースの途中終了 | 直接 | Windowsで別のPythonプロセスを確定前と確定後に通常の終端処理を省いて終了させて再度開き、空き4・予約0と空き1・予約3、整合性okを照合する。 |
| 監視と安全に再開する条件 | 代替 | 進捗のない処理、4刻で進む正常処理、3刻・5刻の監視の比較から、停止と誤検出、再開の条件を選ぶ。 |

一時データベースのプロセス終了と架空の監視の模型。電源断、実機の安全性、個別の安全基準を満たす設計、一般の自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html)
- [Linux Watchdog API](https://docs.kernel.org/watchdog/watchdog-api.html)
