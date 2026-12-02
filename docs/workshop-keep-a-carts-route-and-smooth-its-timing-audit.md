# 棚をよけて、荷車の速さを決めよう

CS2023 の AI-Robotics を扱う。経路の衝突条件と、時刻付き軌道の速さ・接線加速度の制約を分けて候補最適化する。

## 検証の根拠

- 距離１の曲線の弧長に s(u)=3u²−2u³、u=t/T を適用。弧長の速度 s' の最大は1.5/T、接線加速度の絶対値の最大は6/T²。T=1,2,3の比較で通常2、上限1なら3。横方向の加速度はこの簡略模型の採点外。

長さ１の固定経路と三つの候補。曲率による横加速度、連続最適化、不確かな追従と実機の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Modern Robotics の時間スケーリング](https://modernrobotics.northwestern.edu/nu-gm-book-resource/9-1-and-9-2-point-to-point-trajectories-part-2-of-2/)

## 操作型での確認

二つの経路を線で描き、荷車の幅を含む棚との重なりを計算する。軌道では正規化した道程上の最大速度と加速度を所要時間ごとに計算する。旋回時の動きと実機の摩擦は別途評価する。
