# 二つの塔の知らせを効率よく数えられました

CS2023 の PDC-Programs を扱う。更新場所の違いと途中の読取り、最後の合計と再送の扱いを調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ10,000回のイベント | 代替 | Node ワーカーと Atomics.add で毎回更新する実装と二つの小計をまとめる実装を実行した。双方で値10,000、共有加算は10,000回と2回。時間測定ではない。 |

イベント数と通信を固定した比較。任意のコードの記述、停止後の処理、実効性能、遅延の上限、高頻度更新の一般の優位性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Atomics.add](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics.add)
- [Linux per-CPU operations](https://docs.kernel.org/core-api/this_cpu_ops.html)
