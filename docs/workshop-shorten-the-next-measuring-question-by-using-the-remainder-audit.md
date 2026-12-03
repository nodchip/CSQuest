# 余った木を使って二本の切り幅を決めよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 縮約 | 二組の長さの商を使い、余りの組を実際に作る。 |
| 公約数 | 三種類の割る数で元の二本と縮約した二本の余りを照合。 |
| 終了 | 余り0まで進めて得た最大公約数を元の値で確認する。 |

二組を使う固定の教材。一般の不変条件の証明や自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Euclid's algorithm](https://xlinux.nist.gov/dads/HTML/euclidalgo.html)
