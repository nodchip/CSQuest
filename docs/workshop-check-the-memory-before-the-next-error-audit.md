# 次に印が変わる前に点検しよう

CS2023 の OS-Faults を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 検出と訂正 | 同じ一・二ビットの変化を偶数パリティと既存のSECDED模型で比較し、見つけることと直せることを区別する。 |
| 巡回点検 | 既存の再生模型で二つの誤りを起こし、その前後・間で点検して結果が変わることを確かめる。 |
| 安全な診断 | 作業の記録では試験を止め、空きの見本では既知の模様と読み返した札を比較する。 |
| 隔離と復旧 | 一度の訂正、同じ場所の反復、訂正不能で点検記録・移動・控えへの切替えを観察する。 |

有限の8ビット模型。実機でRAM故障を起こす試験、WHEAやEDACの設定、製品の耐久性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Error Detection and Correction](https://docs.kernel.org/driver-api/edac.html)
- [Microsoft WHEA Hardware Error Processing](https://learn.microsoft.com/en-us/windows-hardware/drivers/whea/hardware-error-processing)
