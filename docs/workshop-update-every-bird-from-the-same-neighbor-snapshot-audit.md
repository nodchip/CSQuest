# 近くの仲間を見て飛ぶ群れの動きを確かめられました

CS2023 の AI-Agents を扱う。局所の相手を選び、全ての動きを同じ時点の情報から調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 三羽の同期更新 | 固定例 | 位置(0,1,4)、速度(1,0,−1)。距離3以下の相手を使い、速度を平均に半分近づける。新速度(0.5,0,−0.5)、一単位進んで位置(0.5,1,3.5)。 |

一次元の三羽、一回の固定更新。生物の動きの実測モデル、長い時間の安定性、一般の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Agents 対応表](coverage-ai-agents.md)
- [Reynolds の群れの原論文](https://www.red3d.com/cwr/papers/1987/SIGGRAPH87.pdf)
