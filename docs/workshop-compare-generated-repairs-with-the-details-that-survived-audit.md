# 残った絵と生成した修復案を区別した

CS2023 の AI-Vision を扱う。加える乱れと逆方向の生成を分け、同程度に合う候補を絵の記録に残す。

## 検証の根拠

- 二候補の二乗誤差は (±1)²+(∓1)²=2。拡散型の順方向・逆方向の役割を原論文で確認。

二数値と固定候補。乱れの種類や実モデルの訓練・出力、一般の絵の復元精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239)
