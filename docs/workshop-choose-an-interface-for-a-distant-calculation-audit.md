# 離れた計算へ三つの方法で依頼できました

CS2023 の PDC-Communication を扱う。バイト列・作業集団・関数呼出しの違いを使い、相手と返事を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| TCPとRPCの実行 | 直接 | Node TCP ソケットで改行区切りの JSON-RPC を往復し、A=8、B=12、入力を途中と残りに分割した復元も検査した。 |
| MPIの場面 | 直接 | MPI の通信グループ、ランク、タグを固定した選択。実行環境が異なる接続やMPI実装は評価しない。 |

固定のローカルTCPと整列化した数値の例。実MPIの実行、任意プロトコル、認証、エラー回復と遠隔サービスの作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 9293 TCP](https://www.rfc-editor.org/rfc/rfc9293.html)
- [MPI 4.1 Point-to-Point Communication](https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report/node53.htm)
- [JSON-RPC 2.0](https://www.jsonrpc.org/specification)
