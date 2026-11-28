# 二つの経路を通った光の記録が揃いました

CS2023 の AR-Quantum を扱う。光子一個の記録を集め、振幅が合わさった時に、出口で見える分布が変わることを調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 複素振幅と確率を照合 | 直接 | Pythonの複素指数を使い、二出口の確率を0、45、90、180度で照合。90度10回／1,000回は3／508、45度1,000回は851の出口0を再現する固定疑似乱数標本を調べた。 |
| 一回の検出と分布の関係 | 代替 | 同じ条件を反復する方法と、経路を区別できる印を残した場合の分布を固定選択で比較する。 |

理想的な二経路のシミュレーションと固定の疑似乱数標本。光源の物理、検出器の効率や損失、連続空間の実験、自由な議論は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Quantum Physics I Mach-Zehnder interferometers](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/resources/mach-zehnder-interferometers-and-beam-splitters/)
- [MIT Quantum Physics III Entanglement and Decoherence](https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2016/fc8347d83390a876ee665fbbfd9b2d7f_MIT8_06S16_chap3.pdf)
