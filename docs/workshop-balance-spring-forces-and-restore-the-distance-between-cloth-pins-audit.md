# ばねを張った布の力と、布の長さの直し方を調べよう

CS2023 の GIT-Simulation を扱う。幕の形を保つ二つの模型で、力を足す場合と位置を直す場合の違いが分かりました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 左 |   | − | 4 | × | ( | 1 | . | 5 | − | 1 | ) | = | − | 2 | 。 | 右 |   | + | 4 | × | ( | 2 | − | 1 | ) | = | + | 4 | 。 | 距 | 離 | 2 | → | 1 | の | 同 | 質 | 量 | 補 | 正 | （ | + | 0 | . | 5 | , | − | 0 | . | 5 | ） | 。 |

一次元の固定計算です。布の曲げ、接触、複数制約の収束、刻みの選定や実装は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Müller et al.: Position Based Dynamics](https://www.cs.toronto.edu/~jacobson/seminar/mueller-et-al-2007.pdf)
- [Witkin: Particle System Dynamics](https://www.cs.cmu.edu/~baraff/sigcourse/)
