# 二つの関節で鏡を目印に合わせる

観測所の依頼 `observatory-mirror-arm` は、CS2023 の `MSF-Calculus` KA Core トピック 9（印刷ページ 193）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 順運動学を使う | 腕は各１。土台の角度 a と相対関節角 b から、先端は (cos a+cos(a+b), sin a+sin(a+b))。角度 (0,π/2) のひじは (1,0)、先端は (1,1)。 |
| 逆運動学を使う | 先端の距離 d について d²=2+2cos b。目標 (1,1) は d²=2 なので b=±π/2。根元の角度を合わせると (0,π/2) と (π/2,−π/2) の二組で同じ位置に着く。 |
| 届く範囲を判断する | 障害物と角度の制限がない模型では、届く範囲は原点から距離２以内。二本を重ねて原点にも届く。(2,1) は距離 √5 で範囲外。 |
| 先端の速度を調べる | ヤコビ行列を角速度に掛ける。伸び切った (0,0) のヤコビ行列は行 (0,0) と (2,1) で、瞬間の水平速度は０。折れた姿勢では二方向に速度を作れる。 |
| 勾配降下で予測を学ぶ | 手本は (−1,1)、(0,3)、(1,5)。平均二乗誤差を a と b で偏微分し、初期値 (0,0) から刻み 1/4 で (3/2,2/3) へ更新。学習誤差は 35/3 から 371/108。取っておいた記録による評価を区別する。 |
| 確率分布を変換する | ０から１の一様な X を Y=X² に変える。区間内の累積分布は √y で、微分して密度 1/(2√y)。1/4 以下の確率は 1/2 で、密度全体の積分は１。 |

選択と試行で、運動学、ヤコビ行列、機械学習の勾配、微積分による分布の変換を比較する。二本の腕は二次元かつ長さ１で、先端の向きや障害物は扱わない。機械学習は固定データの一更新を直接評価する。任意のロボットの解法、学習の一般化性能、非単調な確率変換、自由な実装と計算は評価範囲外。

[計算と進行のテスト](../tests/observatory-mirror-arm.test.js)で二つの関節解、有限差分との比較、誤差の減少と確率、進行を確認する。[ブラウザーの検証](../scripts/observatory-mirror-arm.playwright.js)では幅 213・390・1200 px で図と説明、誤答、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [University of Illinois の逆運動学](https://motion.cs.illinois.edu/RoboticSystems/InverseKinematics.html)
- [Lynch と Park の Modern Robotics](https://hades.mech.northwestern.edu/images/2/25/MR-v2.pdf)
- [Google の勾配降下](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent)
- [Penn State STAT 414 の確率変数の変換](https://online.stat.psu.edu/stat414/Lesson22)
