# 二枚の絵から橋を別の場所で眺めよう

CS2023 の GIT-Shading を扱う。既存の二つの画像を移動後の視点へ投影し直し、隠れていた領域と何も観測されていない領域を見分ける。

## 検証の根拠

- 焦点距離2の平行な視点を右に1単位移すと、元の位置5から欄干は4、奥の石壁は4.5に動く。さらに右に移動して移動量を比べる。
- 二枚目を重ねると左側の壁は補われ、右側の壁には記録が残らない。複数の点が同じ列に来た場合は深度を比較して、手前の欄干を残す。

一次元の投影と四列の模型を扱う。色の補間や推測、複雑な射影変換、実画像からの深度推定は評価範囲外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [McMillan and Bishop: Plenoptic Modeling](https://www.cs.princeton.edu/courses/archive/spr01/cs598b/papers/mcmillan95.pdf)
