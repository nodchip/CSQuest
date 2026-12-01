# 二人で共有する数を一件ずつ増やす

CS2023 の FPL-Parallel を扱う。ブラウザーでは二人の係を交互に操作し、帳面の読み書き、途中で割り込めない加算、共通の鍵を比べる。Node の実スレッドでの検証も教材の根拠として残す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 更新喪失 | 読む・書く順を自分で決める。AとBが0を読み、両方が1を書くと1だけ残る | ブラウザーの手順と Node worker_threads の実行を検証 |
| 原子的な加算 | 一手で1を足す操作を二人に頼む。二つ分の加算が残る | ブラウザーで順を選び、Node で二つの Atomics.add の実行値を照合 |
| 排他 | 片方が鍵を持っているときに、もう片方も鍵を取りに来る。両者が読み書きを一つの鍵で守って2件を記録する | 鍵の取得・返却と読み書きをブラウザーで操作。Atomics.compareExchange の実行値を教材の根拠に使う |

固定された二つのスレッドと一つの値。実環境のスケジューラ一般、待つ順、飢餓、公平性、任意のロックや並行コードの記述は直接評価しない。

`tests/workshop-experiments.test.js` で操作順による差と、読み書きの途中で鍵を返した場合を確認する。`scripts/workshop-shared-counter.playwright.js` は幅390px・1280pxで順序の違い、途中保存、鍵の競合、達成を検証する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
