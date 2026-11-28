# 同時に計算して、四か所の累積和を求められました

CS2023 の PDC-Algorithms を扱う。元の値を保ちながら累積和を二段で計算し、段階を進める前の合流を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 既知の累積方式の参照値 | 代替 | Pythonで段階入力の写しを使い、3/1/4/2から3/4/5/6と3/4/8/10を求めて照合した。 |

固定4要素と2段階の例。一般のscanの実装、数値誤差、排他一般、仕事量と実行速度は別に評価する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Blelloch Prefix Sums and Their Applications](https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf)
