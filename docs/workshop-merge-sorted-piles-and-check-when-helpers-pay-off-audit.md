# 二つの札束を合わせて倉の案内を作る

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

両束の先頭を一枚ずつ取り、同じ番号の札を左から取る安定な統合を確かめる。16枚と128枚の固定入力で、比較回数と分担・受け渡しの模型を比較する。途中の未整列な束で二分探索が失敗する事例と、整列済みの版を渡した後の検索を照合する。実環境のソート性能や任意の並行実装は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Nodeの4ワーカーと同じTypedArrayの整列 | 代替 | 各3回、同じ生成配列。4万件の全体で逐次2.22～2.70 ms、分担3.15～5.51 ms。40万件の3組は33.46/23.18、28.88/23.83、31.13/32.01 ms。出力は全要素一致。 |

同一機の整数の固定配列。順序の安定性は少数の札の模型。実装の作成、任意の分布、分散通信、部分検索の実時間、電力量は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html)
- [TypedArray.prototype.sort](https://tc39.es/ecma262/multipage/indexed-collections.html#sec-%typedarray%.prototype.sort)
