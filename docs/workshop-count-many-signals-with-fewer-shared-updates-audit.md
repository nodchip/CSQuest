# 二つの塔から届く知らせを数える

CS2023 の PDC-Programs を扱う。

## 検証の根拠

通知のたびに共有加算する場合と二つの小計を反映する場合で、書き込み回数と合計を比較する。東西の小計を異なる件数にして、一枚ずつ反映する前後の鮮度を確認する。同じ印の再送は、到着した札を全て加算する場合と、処理済みの印を記録する場合を比較する。実行時間や競合回数を測る教材ではない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ10,000回のイベント | 代替 | Node ワーカーと Atomics.add で毎回更新する実装と二つの小計をまとめる実装を実行した。双方で値10,000、共有加算は10,000回と2回。時間測定ではない。 |

任意のコードの記述、停止後の処理、実効性能、遅延の上限は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Atomics.add](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics.add)
- [Linux per-CPU operations](https://docs.kernel.org/core-api/this_cpu_ops.html)
