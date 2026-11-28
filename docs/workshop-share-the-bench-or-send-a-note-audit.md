# 机を共有するか、別の部屋に知らせを送るか

CS2023 の OS-Concurrency を扱う。スレッドが持つ実行の状態と、プロセスの資源を区別する。別プロセスとは明示的な通信や共有が必要で、同じプロセスのスレッドでも使うライブラリやデータによって共有方法は異なる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| プロセスとスレッド | 直接 | WindowsのNode.jsで、Workerと親は同じPID、別プロセスは異なるPIDと確認。共有領域の4→6、複製9に対して親4、パイプの結果6に対して親4を照合。 |
| 並行処理の選択 | 代替 | 別の作業へ切り替え、同期が必要な共有、分離のための通信を状況別に選ぶ。 |

Node.js Workerの実験はJavaScriptの分離と共有の一例。全言語で通常の変数の共有が同じになるわけではない。任意の並行プログラムの作成、実OSの切替え時間や同期費用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [Node.js child_process](https://nodejs.org/api/child_process.html)
