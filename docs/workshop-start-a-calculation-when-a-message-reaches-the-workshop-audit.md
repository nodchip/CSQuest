# 知らせが届いた時に、別の活動を始められました

CS2023 の PDC-Algorithms を扱う。到着する依頼で別の活動を始め、仕事ごとの返事を届けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ローカルの実行例と固定操作 | 代替 | NodeでTCPの二つのJSON-RPC依頼A→8、B→12を照合。別のHTTP試験では依頼到着に反応して要求ごとにWorkerを起動してHTMLを返した。 |

一台のマシンの固定事例。任意サービスの変更、GUIからの実コード、複数の機械間の遅延、障害と認証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
- [JSON-RPC 2.0](https://www.jsonrpc.org/specification)
