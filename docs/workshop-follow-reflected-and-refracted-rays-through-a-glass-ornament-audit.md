# ガラス飾りで反射する光と通る光を追おう

CS2023 の GIT-Shading を扱う。工房のガラス飾りに、面で反射する光と奥へ通る光が描かれました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| P | h | o | n | g |   | の | 角 | 度 | 係 | 数 |   | 0 | . | 5 | ² |   | = |   | 0 | . | 2 | 5 | 。 | S | n | e | l | l |   | で | は |   | s | i | n | ( | 透 | 過 | 角 | ) |   | = |   | 0 | . | 5 | 、 | 透 | 過 | 角 | は | 3 | 0 | ° | 。 |

Phong の角度係数と鏡面透過の固定ケースを判定します。交点探索、自己交差回避、影の判定、複数波長、完全なレンダラーの実装は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PBRT: Roughness Using Microfacet Theory](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory)
- [PBRT: Specular Reflection and Transmission](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission)
