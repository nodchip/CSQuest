# 二人が足した分を、同じ台帳に残す

CS2023 の OS-Concurrency を扱う。実行の順番によって、一つずつ正しく読み書きしても共有する更新が失われる。何を一回の更新として守るかを決め、同じ記録に別のコアや割込みから触ることを考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの実スレッド | 直接 | Node.js Workerを二つ動かし、両方が4を読むよう待ち合わせたときの結果5と、Atomics.addで元の値4・5と結果6を比較。 |
| クリティカル領域と割込み | 代替 | 更新全体の範囲、割込み中に再開できない元の処理、別コアを含めた同期を選ぶ。 |

実験では順番を指定して起こり得る競合の一例を作った。実際に並行に動く順序や性能、任意のコードの正しさ、OSの割込み処理や機械ごとのメモリ順序の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
- [Linux kernel Locking](https://docs.kernel.org/kernel-hacking/locking.html)
- [Linux kernel Spinlocks](https://docs.kernel.org/locking/spinlocks.html)
