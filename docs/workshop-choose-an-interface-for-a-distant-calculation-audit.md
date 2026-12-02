# 離れた工房に二倍の仕事を頼む

CS2023 の PDC-Communication を扱う。

## 検証の根拠

区切り記号で印を切り出す読み方と受け取る塊を依頼と見なす方法を比較する。番号が重なる二組では青の組を指定し、札の種類を保って受け渡す。二倍の計算を二件送り、依頼の印で順不同の返事を仕分ける。ゲームは固定の通信モデルを使う。実MPI、任意のプロトコル、認証、障害回復を評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| TCPとRPCの実行 | 直接 | Node TCP ソケットで改行区切りの JSON-RPC を往復し、A=8、B=12、入力を途中と残りに分割した復元も検査した。 |
| MPIの場面 | 直接 | MPI の通信グループ、ランク、タグを固定した選択。実行環境が異なる接続やMPI実装は評価しない。 |

固定のローカルTCPと整列化した数値の例。実MPIの実行、任意プロトコル、認証、エラー回復と遠隔サービスの作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 9293 TCP](https://www.rfc-editor.org/rfc/rfc9293.html)
- [MPI 4.1 Point-to-Point Communication](https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report/node53.htm)
- [JSON-RPC 2.0](https://www.jsonrpc.org/specification)
