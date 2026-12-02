# 四つの欄を分担し、細かな数も残す

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

行と列を個別に選んで四つの内積を計算し、19、22、43、50を確認する。4枚を異なる順に並べ、各加算をbinary32に丸め、1、2、0を観察する。近い台と運搬を含む遠い台を固定時間で比較し、十分な桁数を使う道具で検算する。固定の表と丸めの模型であり、実機の性能や誤差一般は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 別々の二種類の照合 | 直接 | 既存の実GPU行列積では整数2×2の19/22/43/50と65×65の全4,225欄をCPUと照合した。今回の別の小さい例ではPythonで加算ごとにbinary32へ丸め、順によって1/2/0を確認。 |

整数行列と固定の浮動小数点の二例。一般の誤差・数値安定性、実機のすべての最適化、機械学習の設計、任意のコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python struct floating-point formats](https://docs.python.org/3/library/struct.html#format-characters)
- [WebGPU WGSL](https://www.w3.org/TR/WGSL/)
