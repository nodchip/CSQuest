# 奥行きの地図で隠れる荷物を調べよう

CS2023 の GIT-Shading を扱う。完全に隠れた木箱を描画の一覧から外し、見える場所がある飾り板を残す。

## 検証の根拠

- 木箱の深度0.8は手前の板の最大0.7より大きい。飾り板の深度0.6は二番目で見える。模型では調べた全箇所の判定を描く。
- 未描画の右端を開けると四か所の最大は1で、深度0.95の荷物は広い範囲の判定では除外できない。荷物が隙間のない左二か所に収まる場合は、その範囲で除外できる。

固定タイルを使います。逆深度、画面外にまたがる境界、深度ピラミッドのGPU生成は実装しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GPU Gems Chapter 29: Efficient Occlusion Culling](https://developer.nvidia.com/gpugems/gpugems/part-v-performance-and-practicalities/chapter-29-efficient-occlusion-culling)
