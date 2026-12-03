# 灯りを運ぶ人形の途中の動きをつなごう

CS2023 の GIT-Animation を扱う。

## 検証の根拠

線形とsmoothstepの位置を計算し、時刻を変えて描画する。回転は符号が逆の同じ向きの成分の長さを計算する限定例で、一般の補間実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [glTF 2.0: Interpolation](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#appendix-c-spline-interpolation)
