# 表情を混ぜ、ひじの角度に合わせて布のへこみを直そう

CS2023 の GIT-Animation を扱う。精霊の表情が動き、腕を曲げたときだけ衣装のへこみが小さくなりました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 表 | 情 | 差 | 分 |   | 0 | . | 4 | × | 0 | . | 5 | + | 0 | . | 2 | × | 0 | . | 2 | 5 | = | 0 | . | 2 | 5 | 。 | 姿 | 勢 | を | 4 | 5 | / | 9 | 0 | で | 混 | ぜ | れ | ば | 補 | 正 | 0 | . | 2 | 。 |

一つの座標、一つの角度の固定測定です。複数関節の補正設計、実メッシュへの適用、造形の品質は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Lewis, Cordner and Fong: Pose Space Deformation](https://www.cs.toronto.edu/~jacobson/seminar/lewis-et-al-2000.pdf)
- [Khronos: A Simple Morph Target](https://github.com/KhronosGroup/glTF-Tutorials/blob/main/gltfTutorial/gltfTutorial_017_SimpleMorphTarget.md)
