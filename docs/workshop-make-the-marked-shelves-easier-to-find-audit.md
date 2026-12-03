# 印のある棚へ光を集めよう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 位相と増幅 | 既存のgroverReplayで四候補の正負と確率の変化を追う。 |
| 回数の調整 | 印の割合を替え、振幅を反転する計算と描画で成功確率を観察する。 |
| 出力の検証 | 理想模型で当たりと外れの記録を選び、棚の実際の印を照合する。 |

固定のオラクルと理想モデル。任意の探索でのオラクル構築、作業総時間や実機の高速化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Grover Original Paper](https://arxiv.org/abs/quant-ph/9605043)
- [IBM Quantum Choosing Iterations](https://quantum.cloud.ibm.com/learning/en/courses/fundamentals-of-quantum-algorithms/grover-algorithm/number-of-iterations)
