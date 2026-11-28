# 棚にある最後の一つを、二人に渡さない

CS2023 の OS-Concurrency を扱う。一回のメモリ操作が原子的でも、独立した二行の間に別のスレッドが入れる場合がある。正しく確保するには、条件の確認と変更を一つの仕事として扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有値のコード読解 | 代替 | Atomicsのロード・ストア・加算と、条件確認・減算・成功の手順の違いをコードで追う。 |
| 一つだけの在庫 | 直接 | Node.jsの二つのWorkerに値1を先に見せてから更新し、確認と減算が別なら成功2件・残り−1、比較交換なら成功1件・残り0と確認する。 |

少数行の既定のコードを読んで答えを選ぶ。任意のコードへ競合を検出する機構を実装し、一般のメモリ順序での正しさを証明する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Atomics](https://tc39.es/ecma262/multipage/structured-data.html#sec-atomics-object)
- [OSTEP Common Concurrency Problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)
