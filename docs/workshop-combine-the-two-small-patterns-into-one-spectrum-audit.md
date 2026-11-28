# 繰り返す波を小さく分けて計算できました

CS2023 の AL-Foundational を扱う。偶数と奇数の計算を分け、位相を合わせて同じ変換にした。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| CPUでの独立照合 | 直接 | Pythonの基数2 FFTと定義式のDFTを別実装し、8値を3種類で比較。各点の差は10⁻¹⁰未満、交互1/0の変換は[4,0,0,0,4,0,0,0]。 |

固定8点と基数2の一方式。長さが任意のFFT、複雑な数値誤差、実時間、自由な証明やコードの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cooley and Tukey 1965](https://research.ibm.com/publications/an-algorithm-for-the-machine-calculation-of-complex-fourier-series)
