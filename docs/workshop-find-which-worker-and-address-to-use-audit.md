# 荷物を担当する係に知らせを届けられました

CS2023 の PDC-Programs を扱う。担当の役割、スレッドの識別、外部の主体と宛先を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| プロセスとスレッド | 直接 | Node.js の Worker 二つに別 threadId が付き、process.pid が一致することと、固定の西東役から 3、10、12 が返ることを検査した。 |

固定された役割と実行環境の一例。装置の統合、実際の移転、分散識別子の設計、認証、名前解決は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker threads](https://nodejs.org/api/worker_threads.html)
