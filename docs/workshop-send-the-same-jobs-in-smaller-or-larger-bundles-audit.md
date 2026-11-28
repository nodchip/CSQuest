# 仕事の束を比べ、受け渡しを効率よくできました

CS2023 の PDC-Evaluation を扱う。送り方を調整し、件数、通信の回数、最初と全体の時間で結果を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じローカル試験の記録 | 代替 | 単一のウォーム済みNode Workerで256件を各4回。初回は1件ずつ6.92 ms、16件ずつ2.28 ms。全実行の範囲は4.80～8.87と1.55～2.28 ms。各方式で全256件の結果を照合した。 |

固定のCPU作業、同一マシンのWorker通信、一括到着の短い測定。実ネットワークの性能、通信の全費用、任意の負荷、自由な原因の分析と実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker messaging](https://nodejs.org/api/worker_threads.html)
- [WHATWG High Resolution Time](https://www.w3.org/TR/hr-time/)
