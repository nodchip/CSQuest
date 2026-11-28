# 三つの受け渡し方を使い分けられました

CS2023 の PDC-Communication を扱う。伝言、共有された一つの場所、名前付きの別の写しが見せる値を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 通信路と共有メモリ | 直接 | Node MessageChannel で送信時の1を受信し、SharedArrayBuffer と Atomics では同じ値を1から2に交換した。 |
| 書庫の写し | 直接 | 二つの Map で固定の遅延と同期を再現。実際の分散データストアは扱わない。異種メモリ転送の実例は計算機アーキテクチャのGPU実測と照合する。 |

固定値の三つの例。すべての通信路が送信時に複製するとは限らない。分散システムの一般の遅延、メモリ順序、原子性や実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js MessageChannel](https://nodejs.org/api/worker_threads.html#class-messagechannel)
- [Shared memory](https://tc39.es/ecma262/multipage/structured-data.html#sec-sharedarraybuffer-objects)
