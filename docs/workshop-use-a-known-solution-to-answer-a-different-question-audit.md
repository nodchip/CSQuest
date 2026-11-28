# すでに解ける問題を使って、元の答えを求められました

CS2023 の AL-Strategies を扱う。元の条件を保ったまま別の方法で解き、入出力の対応をたどった。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの固定問題の照合 | 直接 | Pythonでgcd/lcm と12÷6×18=36の一致を確認。B,Dが各辺を覆い、補集合A,Cは両端が残る辺なし。 |

正の二整数と固定の4地点。任意の帰着や近似保証、複雑性の証明、自由な実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python math gcd and lcm](https://docs.python.org/3/library/math.html#math.gcd)
- [AL の帰着の個別検証](archive-reductions-audit.md)
