# 谷の鳥がぶつからず、群れの向きを変えられるようにしよう

CS2023 の GIT-Simulation を扱う。鳥たちは近づきすぎない距離を保ちながら、同じ方へ谷を抜けました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二 | 点 | の | 中 | 心 | ( | 0 | . | 5 | , | 1 | ) | 、 | 平 | 均 | 速 | 度 | ( | 0 | . | 5 | , | 0 | . | 5 | ) | 、 | 自 | 身 | の | 速 | 度 | ( | 1 | , | 0 | ) | 。 | 規 | 則 | の | 合 | 成 | ( | − | 2 | , | 1 | . | 5 | ) | を | 0 | . | 8 | 倍 | 。 |

二個体から一回進路を選ぶ固定模型です。長時間の挙動、生物の実際の規則、衝突回避の保証は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Reynolds: Flocks, Herds, and Schools](https://www.cs.toronto.edu/~dt/siggraph97-course/cwr87/)
