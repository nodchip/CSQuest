# 人と人形が間を空け、合図を確かめて布を運んだ

CS2023 の AI-Robotics を扱う。人と共有する空間・物体・合図を判定し、人形同士の共同計画に必要な条件との違いを比べる。

## 検証の根拠

- 二刻の相対変化は −(1+2)−(1+1)=−5。間隔4は停止までに接触、間隔6は指定の時点で1。声・札はいずれも明示でき、足の動きは確証を要する手掛かり。

架空の一次元計算であり、実際の安全距離・規格・停止中や停止後の人体と機体の動きを検証しない。対話や力制御も固定選択の代替。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [共同作業空間の距離監視に関する NIST 研究](https://www.nist.gov/publications/implementing-speed-and-separation-monitoring-collaborative-robot-workcells)
