# 受け皿と装置を使って、届いた仕事を流す

CS2023 の OS-Devices を扱う。装置とCPUの作業を重ねるためにバッファを使い、送る量を調整する。DMAを選ぶと転送を装置へ任せられるが、準備する費用、使う記憶、完了する時点を扱う必要がある。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一重と二重の受け皿 | 直接 | 既存の3組の模型で受取り2刻・処理3刻を使い、1皿15刻・2皿11刻を照合。 |
| 送る側を待たせる実例 | 直接 | Node.js Writableに4バイトずつ書き、二回目がfalse、処理中と待機の量が8バイト、drain後0バイト、最後までABCD・EFGH・IJKLの順と確認した。 |
| 装置による転送方式 | 代替 | 制御・状態・データへの操作を区別し、小さい転送4刻対7刻・大きい転送64刻対7刻を、CPUが使う時間の仮定で比べる。 |

Node.jsの例は実行環境のバッファで、装置直接アクセスの測定ではない。CPU刻は模型の費用で、全体の遅延や実機のDMA、MMIO、メモリの順序やドライバーの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Device I/O](https://docs.kernel.org/driver-api/device-io.html)
- [Linux Dynamic DMA mapping](https://docs.kernel.org/core-api/dma-api-howto.html)
- [Node.js Stream buffering](https://nodejs.org/api/stream.html#buffering)
