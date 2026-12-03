# 二つの見張りの印で灯りを直そう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 期限 | 測定、待ち、判断、補正の合計時間を計算する。 |
| 緩和 | 読出し行列の二つの誤り率から分布を推定し、較正が変わった場合と比較。 |
| 訂正 | 二つのパリティを計算し、一反転と二反転の結果を比較。 |
| 長い試行 | 独立事象のモデルで二箇所以上の反転と複数回の危険を計算。 |

実際の論理量子ビット、測定自体の誤り、耐故障性の実験は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Dynamic Circuits](https://quantum.cloud.ibm.com/docs/en/guides/execute-dynamic-circuits)
- [IBM Readout Mitigation](https://quantum.cloud.ibm.com/docs/en/tutorials/readout-error-mitigation-sampler)
- [IBM Quantum Repetition Codes](https://quantum.cloud.ibm.com/docs/en/tutorials/repetition-codes)
