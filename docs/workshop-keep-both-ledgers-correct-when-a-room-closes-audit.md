# 東西の倉の帳面をそろえる

CS2023 の PDC-Programs を扱う。

## 検証の根拠

西9・東7から三箱を移す。片方だけ直接公開すれば合計が13になり、下書きに留めてまとめて確定すると外からは合計16に見える。途中で戸を閉めれば未確定値が消え、確定後の通常の開閉では確定値を再読できる。別の比較では西から三箱と二箱を出す二人を動かし、同じ残数を写した二人の更新が上書きされる場合と、順番に数を読む場合を比較する。帳面を失った後の復旧に別の控えを使う。ブラウザーではこの教材の状態を計算し、実際のSQLiteファイルの証拠は既存の検証記録にある。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Transactions](https://www.sqlite.org/lang_transaction.html)
- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html)
