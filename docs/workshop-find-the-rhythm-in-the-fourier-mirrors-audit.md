# 十六枚の鏡から繰り返しの間隔を探そう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 光の位置 | 周期4の既存periodQftStateと、周期3での複素合成を計算し描画する。 |
| 合成の過程 | 元の位置、5番の実・虚成分、強さの二乗を順に見る。 |
| 照合 | 既存periodQftSampleで四つの分母候補の剰余を検査する。 |

十六次元の理想模型。任意の周期推定や量子回路の時間・機器の誤差は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Shor Original Paper](https://arxiv.org/abs/quant-ph/9508027)
- [IBM Quantum Shor Algorithm](https://quantum.cloud.ibm.com/docs/en/tutorials/shors-algorithm)
