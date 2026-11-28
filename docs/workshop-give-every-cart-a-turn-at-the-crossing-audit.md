# 一本の道で、次に通る荷車を決める

CS2023 の AR-IO を扱う。競合した要求にバスを許可し、実際に受け渡した回と待ち時間を区別する。固定優先と巡回を、仕事の条件に合わせて選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定優先と巡回の検査 | 直接 | YoWASP Yosysの3者回路で全員が要求、最初だけ受け取り不可にして5観測。固定A/A/A/A/A、巡回A/A/B/C/A、成立はA/B/C/A。 |
| 待ちと受付の設計 | 代替 | 連続要求、受け手の停止、まとめて運ぶ場合の固定表で、公平性を実時間の上限と区別する。 |

要求が連続する小さな同期回路と有限のモデル。任意の到着、ロックされたバースト、非同期バスの実装、実機の性能や自由な回路設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arm AMBA AXI Architecture](https://documentation-service.arm.com/static/66fd59a21669c0388dca99b7)
- [Yosys Formal verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
