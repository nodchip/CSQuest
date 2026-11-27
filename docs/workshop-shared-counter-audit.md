# 二人で共有する数を一件ずつ増やす

CS2023 の FPL-Parallel を扱う。二つの実スレッドの共有の数を、更新を失う読書き、原子的な加算、共通の鍵を取る読書きで検証する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 更新喪失 | AとBが0を読み、両方が1を書いて1だけ残る | Node worker_threads、SharedArrayBuffer、Atomics.load/store で順を固定して実行 |
| 原子的な加算 | 二つの Atomics.add の古い値は0と1、最後の共有値は2 | 二つの実 Worker で実行 |
| 排他 | Aが獲得している間Bは獲得できない。共通の鍵で各更新をまとめると最後は2 | Atomics.compareExchange の実行値とゲームの固定順を照合 |

固定された二つのスレッドと一つの値。実環境のスケジューラ一般、待つ順、飢餓、公平性、任意のロックや並行コードの記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
