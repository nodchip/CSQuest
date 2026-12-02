# 残り一つの荷物を二重に予約しないようにしよう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

同じ予約の計算を帳面、到着通知、受信箱から実行する。古い状態と新しい状態を比較し、確認と更新が分離した場合の二重予約を計算する。固定の二つの倉庫と共有在庫の例であり、実際のロック、永続性、複数の受付が動く環境の保証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [WHATWG DOM EventTarget](https://dom.spec.whatwg.org/#interface-eventtarget)
