# 二つの方向から来た光と、面が出す光を合わせた

CS2023 の GIT-Rendering を扱う。放出と反射の和を方向ごとに近似し、間接光と一般の方程式とのつながりを判断する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| B | R | D | F | = | 0 | . | 2 | 5 |   | s | r | ⁻ | ¹ | を | 固 | 定 | 。 | 反 | 射 | は | 1 | 2 | × | 0 | . | 2 | 5 | × | 1 | × | 1 | = | 3 | と | 8 | × | 0 | . | 2 | 5 | × | 0 | . | 5 | × | 1 | = | 1 | 。 | 放 | 出 | 2 | で | 合 | 計 | 6 | 、 | A | 遮 | 蔽 | で | 3 | 。 | 残 | り | の | 方 | 向 | は | ０ | と | い | う | 有 | 限 | 近 | 似 | 。 |

二方向、一定BRDF、固定発光。他の面の再帰的な数値解、実測、実世界の照明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Physically Based Rendering の光輸送](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm)
