# 二方向の記録をそろえて精霊の動きを測ろう

CS2023 の GIT-Animation を扱う。二つの記録から位置が測れ、隠れた軸を測り直すコマも分かりました。

## 検証の根拠

- コマ2の正面 [0.30, 1.20] と側面 [0.10, 1.20] から [0.30, 0.10, 1.20] m。コマ3の奥行きは未観測。

平行投影の例です。一般の透視投影の三角測量、実機の校正、人体の姿勢推定と誤差評価は行いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Animation 対応表](coverage-git-animation.md)
