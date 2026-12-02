# 知らせを何通に分けるか決めよう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

既存の組分けと二人への割当ての計算を再利用する。八件の輸送で便数、準備にかかる時間、最初と最後の到着時点を求める。実行した組ごとに担当の終わる時点を算出し、締切に合うか判定する。固定費用と順番を仮定する模型であり、実環境で変動する通信遅延や作業時間は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [CS2023 FPL Parallel](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
