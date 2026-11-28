# 人形から見た灯の位置を工房の地図に直した

CS2023 の AI-Robotics を扱う。回転と平行移動の順を比較し、二次元・三次元で座標を往復する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 例 | の |   | R | z | 9 | 0 |   | は |   | ( | x | , | y | , | z | ) | → | ( | - | y | , | x | , | z | ) | 。 | 二 | 次 | 元 | で |   | R | ( | 1 | , | 0 | ) | + | ( | 3 | , | 2 | ) | = | ( | 3 | , | 3 | ) | 、 | 三 | 次 | 元 | で |   | R | ( | 1 | , | 2 | , | 3 | ) | + | ( | 2 | , | 5 | , | 1 | ) | = | ( | 0 | , | 6 | , | 4 | ) | 。 | 逆 | は |   | R | ^ | T | ( | p | - | t | ) | 。 | 点 | ・ | 原 | 点 | を | 取 | り | 違 | え | た | 場 | 合 | の | 値 | も | 計 | 算 | 。 |

z 軸回りの90度と固定座標。任意軸の連続計算、同次変換の実装、実機校正は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Modern Robotics の同次変換行列](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/)
