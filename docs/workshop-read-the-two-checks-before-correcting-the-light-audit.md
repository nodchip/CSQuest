# 光の違いを読んで補正できました

CS2023 の AR-Quantum を扱う。量子の測定と古典の制御をつなぎ、統計補正と符号化の違いを確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独立照合 | 直接 | Pythonで二方向の確率行列から60/100を復元し、三ビット8通りのシンドロームと独立5%の理想失敗0.725%を確認。 |

一定の遅延と読み取り誤差、独立ビット反転の模型。実機の閾値、相関・位相の誤り、実運用の耐故障性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Dynamic Circuits](https://quantum.cloud.ibm.com/docs/en/guides/execute-dynamic-circuits)
- [IBM Readout Mitigation](https://quantum.cloud.ibm.com/docs/en/tutorials/readout-error-mitigation-sampler)
- [IBM Quantum Repetition Codes](https://quantum.cloud.ibm.com/docs/en/tutorials/repetition-codes)
