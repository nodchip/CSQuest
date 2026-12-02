# 人形の笑みと袖のふくらみを整えよう

CS2023 の GIT-Animation を扱う。

## 検証の根拠

- 頬の基準の横位置1.0に、見本の差分+0.4と+0.2を独立した重みで足す。笑みは半分、口を開ける形は四分の一まで重ね、片方を外した値も確認する。
- 曲がり角に比例するへこみを、0°と90°の補正見本から補間して整える。強い補正を伸ばしたひじにも使うと布が0.4出っ張る。多数の頂点や複数の関節を持つ実モデルの造形は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Lewis, Cordner and Fong: Pose Space Deformation](https://www.cs.toronto.edu/~jacobson/seminar/lewis-et-al-2000.pdf)
- [Khronos: A Simple Morph Target](https://github.com/KhronosGroup/glTF-Tutorials/blob/main/gltfTutorial/gltfTutorial_017_SimpleMorphTarget.md)
