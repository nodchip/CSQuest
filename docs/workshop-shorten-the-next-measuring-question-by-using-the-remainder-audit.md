# 二本の木を、余さずに同じ長さに区切れました

CS2023 の AL-Strategies を扱う。余った長さで問いを小さくし、元の二本の最大公約数を求めた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の剰余の照合 | 直接 | Pythonで112 % 42 = 28、42 % 28 = 14、28 % 14 = 0。gcd(112,42)は14。差と和の両方向で共通約数が保たれる。 |

固定の正の二整数。符号とゼロ、計算量の詳細、任意の証明や実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Euclid's algorithm](https://xlinux.nist.gov/dads/HTML/euclidalgo.html)
