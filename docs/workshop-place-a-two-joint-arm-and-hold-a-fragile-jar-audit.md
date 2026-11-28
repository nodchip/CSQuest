# 腕の曲げ方と壺を支える力を決めた

CS2023 の AI-Robotics を扱う。二関節の手先を計算し、障害物で姿勢を絞って、把持で摩擦と押力の条件を組み合わせる。

## 検証の根拠

- 腕の姿勢は (cos q1+cos(q1+q2), sin q1+sin(q1+q2))。両解が(1,1)、全長2より(3,0)は不可。静止・対称な二接触で垂直荷重6、係数0.5、法線力F各指の摩擦総上限F。F=7のみ提示条件を両方満たす。

平面の固定姿勢と対称な静止把持。腕の回転中の衝突、接触トルク、実機の材質と安全性、一般の解析は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Robotics 対応表](coverage-ai-robotics.md)
