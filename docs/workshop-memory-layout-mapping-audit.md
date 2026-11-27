# 記憶の確保・回収・参照の原典との照合

CS2023 の FPL-Systems を扱う。既存の工房の三つの依頼で、手動管理、自動回収、参照が多すぎる場合や無効な参照が残る場合を検証した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 手動管理 | 長さが違う空きから確保し、解放して再利用を可能にする。先に持つ別名と新しい確保の区別を確認 | [棚の確保と再利用](workshop-memory-rooms-audit.md)、保存された手動の模型 |
| 自動回収 | 根から届く箱と、到達しない輪を分ける。移動時は生きる箱の参照を書き換える | [使わなくなった箱](workshop-collection-tradeoffs-audit.md)と[棚の移動](workshop-memory-rooms-audit.md) |
| 残る記録と無効な参照 | 届くが不要な値の保持と、解放して参照だけ残った場合を区別。後者は読み返さずに参照を外す | [三つの呼出しと片付け](workshop-machine-trays-audit.md) |

三つの固定の操作と判定を再確認した。任意のアロケータや回収器、実メモリへの不正な参照、自由なコード記述、長期のメモリ増加の原因調査は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WG14 N1570 Managed Storage](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
- [Cornell Copying Collection](https://www.cs.cornell.edu/courses/cs4120/2018sp/lectures/39gc/lec39-sp18.pdf)
