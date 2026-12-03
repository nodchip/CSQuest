# 谷の重みを変えて低い場所へ光を導こう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 間隔 | 既存のadiabaticGroundで途中の固有値間隔を求める。 |
| 時間発展 | 1,000区間の複素状態をユニタリに更新し、四つの時間で確率を計算する。 |
| 方式 | 同じ小さな状態のゲート操作と、時間の異なる連続変化の結果を比べる。 |

固定一量子ビット・雑音なしの模型。一般問題の解法や実機の速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Farhi et al. Quantum Computation by Adiabatic Evolution](https://arxiv.org/abs/quant-ph/0001106)
