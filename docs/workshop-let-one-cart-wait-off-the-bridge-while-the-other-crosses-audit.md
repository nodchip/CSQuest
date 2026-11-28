# 橋と待避場所を使い、二台の荷車を通せました

CS2023 の AI-Planning を扱う。二台が同時に場所を使うかを照合し、待機を入れた共同計画を探した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| W–C–E と待避Sの共同計画 | 固定例 | CとSを双方向で結ぶ待避路がある。W/Eから始めて C/E→S/C→C/W→E/W と進む。両台を同時にCへ進める手と、一辺を逆向きに交換する手は衝突となる。 |

固定の四地点、離散時刻、理想の一時刻の移動。現実の交通制御、任意の台数の探索や一般の計画の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Planning 対応表](coverage-ai-planning.md)
