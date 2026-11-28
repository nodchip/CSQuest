# 計算の準備を繰り返さず、八件を処理できました

CS2023 の PDC-Evaluation を扱う。準備を繰り返す回数を減らし、同じ結果と合計時間で確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Node Worker の管理費用 | 代替 | 短い固定計算8件、同じ結果7～14。四回の反復で都度作成73.54～97.35 ms、再利用9.99～11.86 ms。スタートアップ単体ではなく作成から応答、終了までを計測した。 |

関数一つと八回の固定試験。任意の負荷、Workerプールの全機能、メモリ残量と安全、起動単体の費用やコード作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker threads](https://nodejs.org/api/worker_threads.html)
