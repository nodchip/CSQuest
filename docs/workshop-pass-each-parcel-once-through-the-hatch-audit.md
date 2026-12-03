# 受け口の荷を順番に渡そう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 合図 | 有効と準備の全組合せを一刻試し、両方があるときだけ受け取る。 |
| 一枠の交換 | 待ち中はAを保ち、Bを送り手に残す。受取りの立上りでAを出しBを受け入れ、次でBを渡す。 |
| 容量 | 停止する三刻と再開後を、一枠と二枠で比べる。 |
| 件数と順序 | 合図が出る刻を数えると2・4になるが、渡した荷はA・Bの二件と照合する。 |

既存のYoWASP Yosysで検証した同期8ビット模型を参照する。非同期回路、実物の配線や電気的な速度、任意の回路設計は評価しない。

- [Arm の AXI 転送例](https://developer.arm.com/-/media/Arm%20Developer%20Community/PDF/Learn%20the%20Architecture/102202_0100_01_Introduction_to_AMBA_AXI.pdf#page=19)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AMD AXI4-Stream Ports](https://docs.amd.com/r/en-US/pg102-axi-mm2s-mapper/AXI4-Stream-Ports)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
