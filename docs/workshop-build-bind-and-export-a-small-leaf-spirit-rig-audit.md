# 芽の精霊に骨を通し、別の舞台で動くか確かめよう

CS2023 の GIT-Animation を扱う。別の舞台で読み込んだ芽の精霊にも、胴から葉へ動きが伝わりました。

## 検証の根拠

- Blender 5.3.0で造形66頂点・当初2骨・9比較姿勢。書き出した glTF は 15,328 バイト、2 関節、1 アニメーション、6 チャンネル。空のシーンへ再読込後は2関節、1アクション、開始と終了の胴の位置差2.1300001。

事前に用意したモデル・観測表・書き出しを使います。参加者がBlenderを操作して独自の造形、重み、アニメーションを作る能力は直接評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Blender マニュアルの glTF 書き出し](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [芽の精霊の glTF モデル（CC0）](bud-rig.glb)
