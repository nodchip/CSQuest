# 二枚の絵から橋を別の場所で眺めよう

CS2023 の GIT-Shading を扱う。ミナは、右側の壁は元の絵に写っていないと添えて、新しい位置から見た橋を展示しました。

## 検証の根拠

- 右へ移動すると画面上の移動は -f×移動量/奥行き。出力位置は4と4.5。

向きが同じ理想カメラを扱います。奥行き推定、多数画像の統合、未観測領域の生成は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [McMillan and Bishop: Plenoptic Modeling](https://www.cs.princeton.edu/courses/archive/spr01/cs598b/papers/mcmillan95.pdf)
