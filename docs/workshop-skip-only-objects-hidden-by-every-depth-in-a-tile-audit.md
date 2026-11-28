# 奥行きの地図で隠れる荷物を調べよう

CS2023 の GIT-Shading を扱う。ミナは、完全に隠れた木箱だけを描画の一覧から外しました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 0 | . | 8 |   | > |   | 0 | . | 7 | 、 | 0 | . | 6 |   | ≤ |   | 0 | . | 7 | 。 | 未 | 描 | 画 | 1 | を | 含 | む | 親 | タ | イ | ル | の | 最 | 大 | は | 1 | 。 |

固定タイルを使います。逆深度、画面外にまたがる境界、深度ピラミッドのGPU生成は実装しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GPU Gems Chapter 29: Efficient Occlusion Culling](https://developer.nvidia.com/gpugems/gpugems/part-v-performance-and-practicalities/chapter-29-efficient-occlusion-culling)
