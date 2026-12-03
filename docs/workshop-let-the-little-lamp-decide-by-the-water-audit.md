# 川辺の案内灯を水面に合わせよう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 時間 | 観測、判断、表示、遠隔通信の時間を合算し、12・60と期限50を比較する。 |
| 揺らぎ | 水位の列を使い、二つのしきい値と一つのしきい値で切替回数を数える。 |
| 通信の停止 | 遠隔だけの案内と、水辺の案内に記録の送信を加えた場合を確かめる。 |
| 故障と復帰 | 古い値や故障を失効させ、新しく正常な観測から回復させる。 |

水路は固定の模型であり、物理計測・実際の安全機器の設計や運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Zephyr Sensing Samples](https://docs.zephyrproject.org/latest/samples/subsys/sensing/sensing.html)
- [AWS IoT Greengrass local devices](https://docs.aws.amazon.com/greengrass/v2/developerguide/interact-with-local-iot-devices.html)
