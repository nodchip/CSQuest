# 残った絵と生成した修復案を区別した

CS2023 の AI-Vision を扱う。加える乱れと逆方向の生成を分け、同程度に合う候補を絵の記録に残す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二 | 候 | 補 | の | 二 | 乗 | 誤 | 差 | は |   | ( | ± | 1 | ) | ² | + | ( | ∓ | 1 | ) | ² | = | 2 | 。 | 拡 | 散 | 型 | の | 順 | 方 | 向 | ・ | 逆 | 方 | 向 | の | 役 | 割 | を | 原 | 論 | 文 | で | 確 | 認 | 。 |

二数値と固定候補。乱れの種類や実モデルの訓練・出力、一般の絵の復元精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239)
