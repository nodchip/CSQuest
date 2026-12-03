# 封を開けずに札を足し合わせよう

CS2023 の AR-Security を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 役割 | 二つの入力、集計、出力の係の権限を模型で分ける。 |
| 演算 | 固定点で値になる多項式を同じ位置で足し、掛け、評価して平文の演算と照合する。 |
| 費用 | 別のSEAL BFV実験（加算・乗算で全件一致）の保存量とノイズ余裕を読む。 |
| 出力 | 許された合計と他の出力を分ける。 |

多項式の模型には機密を守る性能がない。BFVは既存の独立実験。実運用でのパラメーター、秘密情報の安全性や結果の開示範囲は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft SEAL homomorphic encryption library](https://github.com/microsoft/SEAL)
- [node-seal 7 wrapper](https://github.com/s0l0ist/node-seal)
