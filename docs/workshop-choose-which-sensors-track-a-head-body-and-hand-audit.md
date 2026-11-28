# 頭と体と手を、必要な場所で追跡できるようにしよう

CS2023 の GIT-Immersion を扱う。工房は頭、体、手を必要な場面に応じて測り、見失ったときの印も付けることにしました。

## 検証の根拠

- 方向だけの3DoFと位置もある6DoF。装着カメラの視界と外部装置の視界、手・頭・胴の観測が互いを置き換えないことを固定例で確認。

光学的な二方式の例です。実機の視野、推定精度、ロストからの回復、慣性のドリフトは測定しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: Space and Tracking](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#spaces)
