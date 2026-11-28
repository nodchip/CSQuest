# 表の計算を分担し、値を失わない条件を確かめられました

CS2023 の PDC-Algorithms を扱う。表の出力を分け、同じ値を足す順序が精度に影響することを検算した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 別々の二種類の照合 | 直接 | 既存の実GPU行列積では整数2×2の19/22/43/50と65×65の全4,225欄をCPUと照合した。今回の別の小さい例ではPythonで加算ごとにbinary32へ丸め、順によって1/2/0を確認。 |

整数行列と固定の浮動小数点の二例。一般の誤差・数値安定性、実機のすべての最適化、機械学習の設計、任意のコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python struct floating-point formats](https://docs.python.org/3/library/struct.html#format-characters)
- [WebGPU WGSL](https://www.w3.org/TR/WGSL/)
