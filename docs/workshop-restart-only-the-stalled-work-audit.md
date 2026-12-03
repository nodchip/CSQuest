# 返事はあっても止まった受付を見つけよう

CS2023 の OS-Faults を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 応答と進捗 | 同じ三回の応答があっても注文の進捗が異なる場合を比べる。 |
| 受付の交代 | 止まった油の受付だけを交代し、保存した油4・墨2から新しい仕事が進むことを確認。WindowsのNode.jsで応答だけの子プロセスの終了31、別プロセスから保存値を読んだ終了0を再確認した。 |
| 影響の範囲 | 受付、道具、工房全体の停止に対し、交代や移行がどこまで効くか試す。 |
| 失敗が続く場合 | 試す上限を変え、再開後の注文が一件受け付けられるか確かめる。 |

有限の模型と一時ファイルを使った子プロセスの実験。実OSや装置の強制停止、製品の再起動設定や本番の復旧は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
- [Linux Watchdog API](https://docs.kernel.org/watchdog/watchdog-api.html)
