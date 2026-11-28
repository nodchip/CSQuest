# 台の二つの関節を曲げてランタンを置こう

CS2023 の GIT-Animation を扱う。関節の曲げ方が決まり、ランタンは棚の目印の場所で正しい向きになりました。

## 検証の根拠

- 長さ1ずつ。θ=(90°,−90°)で肘(0,1)、終端(1,1)、絶対角0°。θ=(0°,90°)は同じ終端で絶対角90°。最大距離2。

平面の二関節・固定角度と到達条件のモデルです。一般の自由度、数値逆運動学、物理力と衝突は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Animation 対応表](coverage-git-animation.md)
