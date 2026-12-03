# 何台開けると札が早く片付くか調べよう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 強スケーリング | 1、2、4、8、16台で問題全体を固定し、準備、分担、通信の合計を求める。 |
| 弱スケーリング | 台あたり92刻ぶんの仕事をそろえ、台数を増やした時間を比べる。 |
| 通信費 | 8台と16台で、通信費を含む場合と省いた場合の順位を比較する。 |
| 実験条件 | 問題全体を固定する場合と、一台分を固定する場合で調べられる違いを確かめる。 |

固定の直列部分、通信費の加算、均等な分担の模型。実機の性能、負荷の偏り、通信との重なりは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NERSC Strong and weak scaling](https://docs.nersc.gov/performance/parallelism/)
- [Amdahl, Validity of the single processor approach](https://doi.org/10.1145/1465482.1465560)
