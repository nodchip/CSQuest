# 見る側と光の側からたどる描画を比べた

CS2023 の GIT-Rendering を扱う。前にある面を交点から選び、光源側・画素側の経路と他の描画法の表現・負担を考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同 | 一 | レ | イ | の | 交 | 点 | t | = | − | 1 | , | 2 | , | 5 | で | 最 | 小 | の | 正 | t | = | 2 | 。 | 発 | 光 | か | ら | 経 | 路 | を | 追 | う | 方 | 法 | と | カ | メ | ラ | か | ら | 必 | 要 | な | 経 | 路 | を | 探 | す | 方 | 法 | を | 比 | 較 | 。 | 経 | 路 | 追 | 跡 | の | 間 | 接 | 光 | と | 標 | 本 | に | よ | る | 誤 | 差 | は |   | P | B | R |   | 第 | 4 | 版 | を | 参 | 照 | 。 |

固定距離と描画法の概念例。任意形状のレイ実装、反射の数値シミュレーション、速度実測は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Physically Based Rendering のレイトレーシング入門](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm)
