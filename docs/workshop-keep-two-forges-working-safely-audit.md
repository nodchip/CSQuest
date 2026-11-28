# 二つの炉で一度に作業して、途中の仕事を守る

CS2023 の OS-Concurrency を扱う。空きの確認と鍵の取得を原子的に行い、取得と解放の間に共有する状態を守る。呼出しごとの状態の保護と、同じ処理を途中で再び呼べることも別に確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一枚の鍵と二つの呼出し | 直接 | 既存のスピンロック模型で同時入室と待機を、既存の再入模型でB→B、A→BとB→B、A→Aを比較する。 |
| 同期と再入の条件 | 代替 | スピンとスリープでCPUの使い方が異なること、鍵を持った処理を再び呼ぶ場合に待ちが発生し得ることを選ぶ。 |

有限模型と説明に基づく。CPU間の具体的な命令やメモリバリア、任意の関数の再入可能性、ロックの実装の正しさや性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Spinlocks](https://docs.kernel.org/locking/spinlocks.html)
- [Linux kernel memory barriers](https://docs.kernel.org/core-api/wrappers/memory-barriers.html)
