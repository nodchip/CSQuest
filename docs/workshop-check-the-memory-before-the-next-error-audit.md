# 記憶に残った誤りを点検し、正しい台帳だけを渡す

CS2023 の OS-Faults を扱う。符号の能力に応じた誤りの検出と訂正、巡回の頻度、利用を続ける条件を区別する。どの記憶が使えるか判断するには、誤りが起きた記録も見る。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 巡回点検の模型 | 直接 | 既存の8ビットの模型で、二ビットに重なってからの点検では利用停止、間で訂正すると正しい値を渡せることを確認。 |
| 実機の診断の範囲 | 代替 | 一次資料でECCと報告を照合し、検査用の範囲と作業中の記憶を区別し、訂正の記録と状態の分離を選ぶ。 |

8ビットのSECDED模型は限定例。実機のRAM故障を起こす試験や、WHEA・EDACの設定、製品のECC仕様や耐久性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Error Detection and Correction](https://docs.kernel.org/driver-api/edac.html)
- [Microsoft WHEA Hardware Error Processing](https://learn.microsoft.com/en-us/windows-hardware/drivers/whea/hardware-error-processing)
