# 影絵の見張り台を組み替えよう

CS2023 の GIT-Immersion を扱う。

## 検証の根拠

- 頭の向きだけ、頭の位置も測る、胴と指も独立して測る、の三構成で、前進・回転、ひざ曲げ、指を握る動きを観測する。
- 部屋の特徴を失った装着視点と、幕で視線を遮られた外部視点を再現する。慣性で短時間だけ頭の向きを補っても位置は不明として扱う。実機の精度、復帰時間、ドリフトは扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: Space and Tracking](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#spaces)
