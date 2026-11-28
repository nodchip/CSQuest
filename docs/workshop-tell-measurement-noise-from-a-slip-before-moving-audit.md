# 測り違いと車輪の滑りを見分けた

CS2023 の AI-Robotics を扱う。別種類の不確かさを識別し、数値を更新してから、確かめ直す方法を選ぶ。

## 検証の根拠

- 乾いた平均10、湿った平均13。移動直後の二候補は3/4と1/4。独立な反応・不反応の尤度は棚あり・なしとも4/25、等しい事前から事後は1/2。

偏り・確率を与えた架空条件。センサーの校正手順、誤差の学習、実機の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Robotics 対応表](coverage-ai-robotics.md)
