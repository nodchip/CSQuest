# 欠けた絵と補ったところを見比べよう

CS2023 の AI-Vision を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 乱れと補い | 五箇所のノイズと近傍平均を計算し、実際の誤差を比較。 |
| 候補 | 生き残った二つの値からそれぞれの二乗誤差を計算する。 |
| 記録 | 既存のinpaintValuesで二か所を更新し、観測済みと補った箇所を区別する。 |

生成モデルの訓練・確率推定、史料の真正性を直接検証するものではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239)
