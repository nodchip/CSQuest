# 空いた作業枠を次の人に渡す

CS2023 の OS-Concurrency を扱う。同期は、同じ値の更新を一人ずつ行う、同時に使える数を数える、必要な条件を待つという役割に分かれる。ミューテックスで残数の確認と変更を原子的に見せ、条件変数で待機中に別の仕事が返却できる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Pythonの二枠と条件待ち | 直接 | BoundedSemaphore(2)の取得結果が可・可・不可・返却後に可、Condition.wait_forで条件を偽・偽・真と読んで記録を一度取り出したことを確認。 |
| 同期の組み合わせ | 代替 | 三機構の利点を対応づけ、残数の確認と変更を一つの排他区間で扱い、待機中は鍵を解放して条件を再確認する手順を選ぶ。 |

二枠と一つの待ち手のPythonの実験。原子的加算と割込みの既存依頼は別の教材にある。任意のコードの作成、待ち手が選ばれる順序、実OSの実装、性能や一般の正しさは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python threading Semaphore and Condition](https://docs.python.org/3/library/threading.html)
- [OSTEP Semaphores](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf)
- [OSTEP Condition Variables](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf)
