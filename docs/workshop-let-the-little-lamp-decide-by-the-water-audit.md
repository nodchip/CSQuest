# 水路の模型が近くで案内できました

CS2023 の AR-Heterogeneity を扱う。水路の模型で、観測してから案内するまでを手元でつなぎ、通信のない時と観測が古い時の処理を分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 模型の状態を照合する | 直接 | WindowsでCの模型を実行。9条件の案内灯は110001001。手元12 msと遠く60 msの仮定の合計を50 msの期限と照合した。同じ判断部をCortex-M0向けにコンパイルした。 |
| 手元と遠くで役割を分ける | 代替 | 手元で期限内の判断を続け、遠くで集計や記録を行う構成と、古い観測や異常の規則を選ぶ。 |

観測値・時間・案内灯が固定の模型。端末への書き込み、実センサー、実物の水路、実時間や省電力、故障時の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Zephyr Sensing Samples](https://docs.zephyrproject.org/latest/samples/subsys/sensing/sensing.html)
- [AWS IoT Greengrass local devices](https://docs.aws.amazon.com/greengrass/v2/developerguide/interact-with-local-iot-devices.html)
