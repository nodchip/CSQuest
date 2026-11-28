# 二種類の隠れた規則を読み取れました

CS2023 の AR-Quantum を扱う。一度の問い合わせで読める列と、複数の条件で絞る差を分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 符号の干渉とサンプルの分布 | 直接 | PythonのWalsh変換で4ビット1011に集中。Simonの6量子ビット状態ベクトルで3ビットの差101・011の各四候補と確率1/4、XOR差の制約からの復元を確認した。 |

約束を満たす小さなオラクルの固定例。任意の回路実装、一般の計算量、実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Bernstein and Vazirani](https://epubs.siam.org/doi/pdf/10.1137/S0097539796300921)
- [Simon](https://epubs.siam.org/doi/abs/10.1137/S0097539796298637)
