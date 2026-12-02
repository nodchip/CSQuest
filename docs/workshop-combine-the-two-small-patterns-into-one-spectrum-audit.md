# 水面の八つの測りを二組に分ける

CS2023 の AL-Foundational を扱う。

## 検証の根拠

交互の1と0を、前半・後半または偶数・奇数位置で分けて比べる。点入力では奇数部分を係数で調整しないと結果が一致せず、調整してから合成すると定義式に一致する。二つの入力で複素数の出力差と係数を掛けた回数を比較する。固定八点であり、実時間や一般の誤差解析は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| CPUでの独立照合 | 直接 | Pythonの基数2 FFTと定義式のDFTを別実装し、8値を3種類で比較。各点の差は10⁻¹⁰未満、交互1/0の変換は[4,0,0,0,4,0,0,0]。 |

固定8点と基数2の一方式。長さが任意のFFT、複雑な数値誤差、実時間、自由な証明やコードの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cooley and Tukey 1965](https://research.ibm.com/publications/an-algorithm-for-the-machine-calculation-of-complex-fourier-series)
