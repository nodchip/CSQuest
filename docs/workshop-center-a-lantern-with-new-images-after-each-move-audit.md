# 新しい画像を見ながら人形を灯に合わせた

CS2023 の AI-Robotics を扱う。画像の誤差から進む方向を決め、再観測で中心を確認し、外れた場合の分岐を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 既 | 存 | の |   | ` | s | r | c | / | v | i | s | u | a | l | - | c | o | n | t | r | o | l | . | j | s | ` |   | の | 一 | 軸 | モ | デ | ル | と | 照 | 合 | 。 | 画 | 像 | 誤 | 差 | は | 灯 | の | 位 | 置 | − | 機 | 体 | の | 位 | 置 | 。 | ± | 2 | の | 視 | 野 | 、 | 右 | の | 対 | 象 | で | 2 | → | 1 | → | 0 | と | な | り | 、 | 視 | 野 | 外 | は | 未 | 観 | 測 | 。 |

五マスの正確な画像模型。障害物は確認済みとする。連続制御、追跡の失敗や遅延、画像認識、実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Chaumette と Hutchinson の視覚サーボ](https://faculty.cc.gatech.edu/~seth/ResPages/pdfs/ChaHut06.pdf)
