# 二つの計算台で共通の数を正しく更新する

CS2023 の AR-Assembly を扱う。コアやスレッドごとの実行状態と、同じアドレスで共有される値を区別する。共通の結果を扱うには、更新と完了の両方を調整する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有するカウンター | 直接 | 同じNodeプロセスの二つのworker_threads、SharedArrayBuffer、Atomics.addで各5,000回。終了後の共通カウンター10,000と参加スレッド2を確認。 |
| 命令と同期を説明する | 代替 | 二つの読み書きの順序で値が失われる例、不可分の加算、実行単位・共有・SIMDの役割を選択。 |

Nodeの共有配列と有限の模型を使う。物理コアの割当、メモリ順序の規則一般、ハードウェア整合プロトコル、実測の性能、自由なプログラミングは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
- [LLVM Auto-Vectorization](https://llvm.org/docs/Vectorizers.html)
