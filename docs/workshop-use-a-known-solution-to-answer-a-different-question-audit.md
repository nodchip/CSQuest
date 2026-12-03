# 解ける問いに置き換えて鐘と道を調べよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 数 | 二組の最大公約数と最小公倍数を実際に計算。 |
| 補集合 | 四点の道で選んだ端と見張れない道を計算する。 |
| 復元 | 残す側の候補から逆を得て、元の三辺の条件を満たすか照合する。 |

固定例の確認。帰着の一般的な証明や実装、複雑性の解析は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python math gcd and lcm](https://docs.python.org/3/library/math.html#math.gcd)
- [AL の帰着の個別検証](archive-reductions-audit.md)
