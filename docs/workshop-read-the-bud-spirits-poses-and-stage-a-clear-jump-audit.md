# 芽の精霊の跳び方を見て、動きの作り方を選ぼう

CS2023 の GIT-Animation を扱う。舞台の絵では、精霊が跳ぶ前の支度と着地後の葉の揺れがよく見えるようになりました。

## 検証の根拠

- Blender 5.3.0で66頂点・2本の骨のオリジナルモデルを作成。姿勢9枚の輪郭を12fpsのアニメーションから抽出。ゲームの図用モデルと姿勢データはCC0-1.0。

指定の図と時刻、制作案を使います。自由な演出や原画制作、人物の動きの自然さ、芸術的な魅力は直接評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Lasseter: Principles of Traditional Animation Applied to 3D Computer Animation](https://www.cs.utexas.edu/~fussell/courses/cs384g-fall2011/projects/animator/lasseter.pdf)
- [Blender マニュアルの glTF 書き出し](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [芽の精霊の glTF モデル（CC0）](bud-rig.glb)
