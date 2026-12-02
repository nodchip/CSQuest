# 伝言が届いたら別の台で荷の数を調べる

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

到着前の手待ちと受付の進行、到着後に別台で始まる計算を比較する。青が先に届いても赤が先に終わる条件で、到着順に返すと誤配すること、印を付けると正しい相手に渡せることを検査する。順序を保つ二つの断片を連結し、終わりの印で二通を読む。固定の模型であり、実機の通信性能、RPCの実装や異常系は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ローカルの実行例と固定操作 | 代替 | NodeでTCPの二つのJSON-RPC依頼A→8、B→12を照合。別のHTTP試験では依頼到着に反応して要求ごとにWorkerを起動してHTMLを返した。 |

一台のマシンの固定事例。任意サービスの変更、GUIからの実コード、複数の機械間の遅延、障害と認証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
- [JSON-RPC 2.0](https://www.jsonrpc.org/specification)
