# 共用棚の記録を、一つずつ正しく変える

CS2023 の OS-Concurrency を扱う。OSの共有する対象に原子的にアクセスする方法には、全体の鍵、対象ごとの鍵、比較交換などを使うロックなしの構造がある。鍵の待ちと順序、更新前に読んだ値の扱い、外した項目の寿命がそれぞれ問題になる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 鍵の範囲とロックなしの模型 | 直接 | 既存の鍵の範囲の模型で別々の棚4対2刻、同じ棚4対4刻。更新番号の模型で同じ先頭に戻った時の古い比較交換が通る場合と拒否される場合を確認する。 |
| 原子的なデータ構造 | 代替 | 複数の鍵の取得順、ロックフリーでの進行、項目を再利用する時点を状況に応じて選ぶ。 |

ゲームは短い履歴と指定した時間の例。ロックフリーを一般に証明したり、実OSのオブジェクトやリストを実装して性能を測ったりする能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Michael and Scott, Concurrent Queue Algorithms](https://doi.org/10.1145/248052.248106)
- [IBM Research, Hazard pointers](https://research.ibm.com/publications/hazard-pointers-safe-memory-reclamation-for-lock-free-objects)
