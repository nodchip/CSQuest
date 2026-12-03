# 芽の精霊の胴と葉が動くように仕立てよう

CS2023 の GIT-Animation を扱う。

## 検証の根拠

胴を移動し、親子関係と二つの重みで位置を計算する。別の舞台はデータを実際に保存形式へ写して再読込する模型。元のglTFを直接読み出す機能、自由な制作は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Blender マニュアルの glTF 書き出し](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [芽の精霊の glTF モデル（CC0）](bud-rig.glb)
