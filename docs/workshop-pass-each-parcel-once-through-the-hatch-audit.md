# 合図をそろえて、荷物を一つずつ渡す

CS2023 の AR-IO を扱う。有効と受け取り可能の両方を立上りで確認し、バッファが満杯なら値を保って待つ。成立した受け渡しから順序と個数を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 1枠の状態を検証 | 直接 | 8ビットの同期バッファをYoWASP Yosysの時系列SATで検査。リセット後空、65(A)保持、待ち中は空きなし、同じ立上りで受渡しと66(B)受入、Bの後に空の5観測を確認。 |
| 受け口の容量 | 代替 | 有限の枠が停止時に満杯になること、待たせながらデータと順を守る手順を選ぶ。 |

単一クロックの8ビット1枠と容量の固定例。非同期クロック、実物の配線・速度、プロトコル全体や任意の回路設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AMD AXI4-Stream Ports](https://docs.amd.com/r/en-US/pg102-axi-mm2s-mapper/AXI4-Stream-Ports)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
