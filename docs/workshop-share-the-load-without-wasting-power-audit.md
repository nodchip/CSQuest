# 四つの灯りを無理なくつなごう

CS2023 の AR-Logic を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 出口の負荷 | 灯りごとにつなぐ先を選ぶ。全部を直結すると門の負荷は8。二つずつ分けると各出口の負荷は4で、最後に灯るまで中継一段分の時間がかかる。 |
| 動的電力 | 強さと速さを変え、一定の容量と活動率のもとで0.50、0.32、0.16の各目盛りを比較する。 |
| 並行作業 | 二通りの準備時間で1、2、4台を動かす。既存の模型で経過時間、平均電力、エネルギーを測る。 |
| 期限とエネルギー | 10刻に対し二台では遅く、四台では上限を超える。期限を12刻にすると二台で上限50以内に収まる。 |

回路と台ごとの消費は仮定。回路の実測、漏れ電流、電圧と安定速度の実測、自由な評価計画は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 CMOS Technology](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c8/c8s1/)
- [MIT Energy and Power in CMOS](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/resources/demo_18rp/)
- [Analog Devices Gate Loading](https://www.analog.com/media/en/technical-documentation/application-notes/294542582256114777959693992461771205an280.pdf)
