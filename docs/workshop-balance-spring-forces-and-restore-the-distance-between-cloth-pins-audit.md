# 幕の留め具にかかる力を調べよう

CS2023 の GIT-Simulation を扱う。

## 検証の根拠

- 端を0と3.5に固定し、自然長1、係数4のばね二本で引く。中央が1.5、1.75、2のとき合力は右へ2、0、左へ2。
- 予測位置0、2から間隔1に直す。二点を同じだけ動かすだけでは距離2のまま。逆質量が等しいと0.5、1.5へ、左を固定すると0、1へ修正し、一刻みの位置差から速度も求める。布の曲げや接触、複数制約の収束を扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Müller et al.: Position Based Dynamics](https://www.cs.toronto.edu/~jacobson/seminar/mueller-et-al-2007.pdf)
- [Witkin: Particle System Dynamics](https://www.cs.cmu.edu/~baraff/sigcourse/)
