# 届いた数を合わせて一日分の平均を出す

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

札を用意して渡し、集計係が受け取った件数を数え、三枚そろった時だけ平均6を出す。大きな基準に2、6、10を足した例でNumberとBigIntによる平均を比べる。値の大きさごとに作成、受け渡し、集計の進行を同じデータで計算する。固定模型であり、実際のWorkerや異なる負荷の性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Node WorkerとMessageChannel | 代替 | 各4万値で256個ずつ。小さい値の和5,112,410、多倍長の和は4万×2¹⁶⁰+5,112,410。起動後の一組で小0.16/3.90 ms、大4.64/11.08 ms（逐次/2Worker）。全出力を式で検算した。 |

固定の一台、NodeのNumber/BigIntと短い入力。処理の分離は並行の例で、性能改善を保証しない。コード、一般の精度や負荷、複数の装置への転送は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js MessageChannel](https://nodejs.org/api/worker_threads.html#class-messagechannel)
- [ECMAScript BigInt Type](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-ecmascript-language-types-bigint-type)
