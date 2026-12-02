# 隣の工房へ荷の数を伝える

CS2023 の PDC-Communication を扱う。

## 検証の根拠

伝言は送った値を受け箱に写し、受け取ると箱から除く。二人が同じ値を読む帳面では、東の交換で西に見える値も変わる。更新の写しは別に持ち、届ける操作の前後で本館と別館の値を読む。固定の模型を通じた比較で、通信方式一般のコピー保証、メモリ順序、遅延分布を評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 通信路と共有メモリ | 直接 | Node MessageChannel で送信時の1を受信し、SharedArrayBuffer と Atomics では同じ値を1から2に交換した。 |
| 書庫の写し | 直接 | 二つの Map で固定の遅延と同期を再現。実際の分散データストアは扱わない。異種メモリ転送の実例は計算機アーキテクチャのGPU実測と照合する。 |

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js MessageChannel](https://nodejs.org/api/worker_threads.html#class-messagechannel)
- [Shared memory](https://tc39.es/ecma262/multipage/structured-data.html#sec-sharedarraybuffer-objects)
