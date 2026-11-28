# センサーの値で旗を回し、目標へ着いたか確かめよう

CS2023 の GIT-Physical を扱う。旗は明るさに合わせた向きへ回り、実際に着いたかも確かめられました。

## 検証の根拠

- 20〜80を0〜120°へ。中点50→60°。独立の試行で30°→目標120°に最大15°ずつ、初回45°。既存の依頼219は操作可能な仮想サーボ。

固定の読取りと角速度上限で評価します。実機の電源や負荷、制御の安定性、回路とプログラムを作成する技能は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arduino Servo Library](https://docs.arduino.cc/libraries/servo/)
