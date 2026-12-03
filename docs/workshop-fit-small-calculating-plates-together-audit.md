# 小さな板をつないで道具を仕上げよう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 板をつなぐ | 板の関係を変更し、横または上下の接続を確認。 |
| 費用と歩留まり | 部品の合格率と組立ての合格率を別に数え、良品当たりの費用を計算。 |
| 遅延と熱 | 放熱の有無を含む四構成で、二条件を満たすか照合。 |
| 点検 | 単体・組立て・動作で異なる不具合が見つかることを模型で比較。 |

物理的な温度、接続の仕様や歩留まりを新しく測定する操作ではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCIe Consortium Specifications](https://www.uciexpress.org/specifications)
- [TSMC SoIC 3D integration](https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/SoIC_inDepth.htm)
- [Intel Advanced Packaging and Known Good Die](https://www.intel.com/content/www/us/en/foundry/packaging.html)
