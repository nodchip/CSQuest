# 鏡で間隔を探し、二十一の箱を分けよう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 状態と干渉 | 512札の剰余ごとに複素の合計を求め、入力一件を残した場合と比較。 |
| 後処理 | 固定の近似分数の分母を剰余列で照合し、使える次数を判断。 |
| 約数 | 7、8、9と21の最大公約数を実際に計算する。 |
| 再試行 | 底を2と4に変え、位数と偶奇を比較。 |

512次元の古典的なシミュレーションであり、一般の連分数の実装、量子ハードウェアの性能や一般の大きな数を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Shor Original Paper](https://arxiv.org/abs/quant-ph/9508027)
- [IBM Quantum Shor Algorithm](https://quantum.cloud.ibm.com/docs/en/tutorials/shors-algorithm)
