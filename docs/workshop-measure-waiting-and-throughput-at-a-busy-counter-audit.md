# 混み合う受付の処理量と待ちを比べられました

CS2023 の PDC-Evaluation を扱う。混雑時の目標に合わせて測定内容を決め、一度の結果と比較に必要な条件を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ計算のローカル実測 | 代替 | Node のウォームアップ済み Worker 1本または4本で、開始時に用意した96回の同じ計算を各4回実行。初回は36.55/11.74 ms、p95は35.21/11.41 ms。全件の結果を照合した。全実行の総時間の範囲は1本35.67～39.25、4本11.69～12.08 ms。 |

同じ一台のNode環境の短いCPU作業。実ネットワーク、処理中断や消失、複数利用者の公平性、他の負荷・端末、サービスの実運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html)
- [WHATWG High Resolution Time](https://www.w3.org/TR/hr-time/)
