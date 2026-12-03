# 荷を受け取る皿を使い分けよう

CS2023 の OS-Devices を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 皿の枚数 | 既存の受取りと仕上げの模型で、1皿15刻と2皿11刻を比較。受取りと仕上げが重なった時間も示す。 |
| 満杯と合図 | 二組とも受け取っていることを記し、二組を仕上げてから三組目を送り、順に仕上げる。以前の Node.js 実測では4バイトずつ二回の書込みで8バイトとなり、`drain` 後に再開して順番を保った。 |
| 道具への合図 | 状態を見ても仕事は進まない。作業を始め、時を進め、準備ができた荷を一度だけ受け取る。 |
| 運び手 | 4単位と64単位の荷を手渡し、運び手の両方で試し、係が作業に使った時間を比較。 |
| 運んだ荷の受け渡し | 置き場を予約してから運び始め、途中で開けないこと、運び終えた後で受け取れることを記す。 |

係が使った時間と道具の動きは模型上の値。実機の DMA、MMIO、メモリ同期、ドライバー実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Device I/O](https://docs.kernel.org/driver-api/device-io.html)
- [Linux Dynamic DMA mapping](https://docs.kernel.org/core-api/dma-api-howto.html)
- [Node.js Stream buffering](https://nodejs.org/api/stream.html#buffering)
