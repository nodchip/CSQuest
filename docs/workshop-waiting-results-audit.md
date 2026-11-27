# 届け物を待つ間に、別の仕事を進める

CS2023 の FPL-Parallel を扱う。同期と非同期の続きが動く順を比較する。JavaScript の Promise と await、Python Future の結果取得を、未完了・成功・失敗で検証する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同期と非同期 | 結果を待ってから次の作業か、独立した作業を先にできるか比較 | 固定の順序表と JavaScript の実行 |
| await と Promise | await、別作業、resolve、再開の順。成功3と拒否 missing を検証 | Node の Promise.withResolvers と async/await |
| Future | 二つの実スレッドに仕事を任せ、実行中を確認し、値3と ValueError を読む | Python concurrent.futures.ThreadPoolExecutor と Event |

JavaScript の一つの非同期関数と Python の一つの Future API の例。全ての future 型や実行順、マイクロタスクとタスク源の一般則、自由な非同期コードを直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise-objects)
- [Python concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html)
