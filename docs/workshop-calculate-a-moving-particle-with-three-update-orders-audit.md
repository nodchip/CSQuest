# 水滴の位置を、時間の進め方を変えて求めよう

CS2023 の GIT-Simulation を扱う。工房は水滴の軌跡を描き、ばねのように力が変わる場合にも確かめ方を用意しました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| x | 0 | = | 0 |   | v | 0 | = | 2 |   | a | = | − | 4 |   | d | t | = | . | 5 |   | に | 対 | し | 、 | 前 | 進 |   | x | 1 | = | 1 | 、 | 半 | 陰 | 的 |   | x | 1 | = | 0 | 、 | 中 | 点 |   | x | 1 | = | . | 5 | 、 | い | ず | れ | も |   | v | 1 | = | 0 | 。 | 一 | 定 | 加 | 速 | 度 | の | 解 | 析 | 解 |   | x | 1 | = | . | 5 | 。 |

固定の一次元ケースと検証方針です。任意の力のプログラム、一般の安定性証明と実験は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Witkin: Particle System Dynamics](https://www.cs.cmu.edu/~baraff/sigcourse/)
