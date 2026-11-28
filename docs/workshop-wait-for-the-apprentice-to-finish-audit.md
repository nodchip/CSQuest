# 見習いが仕事を終えるのを待ち、結果を受け取る

CS2023 の OS-Concurrency を扱う。作業が実行可能になることと、実際に実行されること、終了することは別々の段階。ライブラリごとの開始、終了を待つ操作、資源を解放する指定の契約を理解する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Pythonスレッドの実験 | 直接 | 開始前のfalse、待機とタイムアウト後のtrue、終了後のfalse、結果6、二度目のstartのRuntimeErrorを実際に照合する。 |
| 状態とPOSIXでの終了の扱い | 代替 | 準備、実行、待機、終了、スレッドの実行状態と共有資源を選ぶ。資料に基づきjoinとdetachを区別する。 |

Pythonのis_aliveは実行可能・実行中・待機中を区別しない。POSIXのjoin・detachは資料に基づく比較。実スケジューラの内部状態や任意のプログラムでの終了処理は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python threading](https://docs.python.org/3/library/threading.html#thread-objects)
- [The Open Group pthread_join](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_join.html)
- [The Open Group pthread_detach](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_detach.html)
