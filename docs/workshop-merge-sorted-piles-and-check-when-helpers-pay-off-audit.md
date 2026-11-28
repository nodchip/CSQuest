# 札を並行に並べ、検索できる形にまとめられました

CS2023 の PDC-Algorithms を扱う。別々の列をまとめ、入力の大きさによって分担が有利になる場合を見分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Nodeの4ワーカーと同じTypedArrayの整列 | 代替 | 各3回、同じ生成配列。4万件の全体で逐次2.22～2.70 ms、分担3.15～5.51 ms。40万件の3組は33.46/23.18、28.88/23.83、31.13/32.01 ms。出力は全要素一致。 |

同一機の整数の固定配列。順序の安定性は少数の札の模型。実装の作成、任意の分布、分散通信、部分検索の実時間、電力量は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html)
- [TypedArray.prototype.sort](https://tc39.es/ecma262/multipage/indexed-collections.html#sec-%typedarray%.prototype.sort)
