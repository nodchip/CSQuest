# 見習いの仕上がりを待つ

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 作業できる時点 | 台帳待ちでは別の係が台を使う。鐘だけでは台帳待ちが続き、到着で順番待ちに変わる。台が空いてから再開し、仕上げる。 |
| 続きの記録 | 各職人を切り替え、先に進めた手数を双方が覚えていることと、一つの留め具束を二人が使うことを確かめる。 |
| 期限と終了 | 短い期限に達しても見習いは台帳待ち。終了後に結果の6個を受け取り、使用済みの仕事を頼む札を拒否する。実際のPythonの動作との対応は解説に置く。 |
| 結果と片付け | 既存の合流模型で、終了前から待つ、終了後に結果を受け取る、終わったら自動で片付ける三通りを動かす。片付けを任せた試行では終了値を合流で受け取らない。 |

Pythonのis_alive()は実行可能・実行中・待機中を区別しない。POSIXの合流操作を実行することや、実スケジューラの内部状態、任意の並行プログラムの終了処理は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python threading](https://docs.python.org/3/library/threading.html#thread-objects)
- [The Open Group pthread_join](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_join.html)
- [The Open Group pthread_detach](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_detach.html)
