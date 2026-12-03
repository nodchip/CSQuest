# 一本橋を三台で使い分けよう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 順位 | 固定優先でA、A、A、巡回でA、B、Cになる有限の同期模型。 |
| 待つ刻 | 許可の候補を出しても受取可能でなければ巡回位置を進めず、準備ができてからA、B、Cを渡す。 |
| 回数と時間 | Cの前に二回成立する条件を保ち、停止の有無でCまでの時刻を比べる。 |
| まとめて運ぶ | 固定、一回交代、四回交代でBの待ちを比較し、Pythonでも停止あり・なしの成立順を確認した。 |

既存のYoWASP Yosysの三者同期回路の検査を参照する。任意の到着やバーストの仕様、実機の性能や任意の回路設計は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arm AMBA AXI Architecture](https://documentation-service.arm.com/static/66fd59a21669c0388dca99b7)
- [Yosys Formal verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
