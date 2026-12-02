# 工房の台へ仕事札を配る

CS2023 の PDC-Programs を扱う。

## 検証の根拠

空いている台を押すたびに先頭の札が移り、使っている台には新しい札を渡せない。台が空いたら先着順で次の札を配る設定で、1台と2台の記録を計算する。刻みごとに交代する1台と、同時に2件を進める2台を同じ仕事で比較する。切り替えの負担、共有資源の競合、任意のスケジューラの設計は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker threads](https://nodejs.org/api/worker_threads.html)
