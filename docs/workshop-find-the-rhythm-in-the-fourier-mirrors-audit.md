# 札の間隔を鏡の山から読み取れました

CS2023 の AR-Quantum を扱う。逆QFTの計算が作る山と、測定後に周期を確かめる計算を分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 計算による分布とコードの流れ | 直接 | Pythonの複素指数でQ=16の周期4・ずれ0と1、切詰めた周期3の主要確率37.5%・23.36%・23.36%を照合した。 |
| 固定のコードを分析する | 代替 | 振幅を置く行、合成する行、二乗して確率にする行、測定後の検査を区別する。 |

16状態の周期模型と整数15の固定例。任意の回路実装、自由なコード分析、実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Shor Original Paper](https://arxiv.org/abs/quant-ph/9508027)
- [IBM Quantum Shor Algorithm](https://quantum.cloud.ibm.com/docs/en/tutorials/shors-algorithm)
