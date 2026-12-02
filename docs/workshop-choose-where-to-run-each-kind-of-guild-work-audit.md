# 工房の仕事を手分けして引き受ける

CS2023 の PDC-Algorithms を扱う。

## 検証の根拠

荷が届くまで鈴が鳴らないことを確かめ、札と秤の仕事を独立した持ち場に割り当てる。作業台と転送時間・貸し賃から拠点ごとの比較値を求める。帳面の持ち出しを拒み、工房内で一台と複数台の時間を比較する。固定時間による代表例であり、実配置、運用や法的要件は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の条件に対する照合 | 代替 | 六方式を固定した役割に分け、外に出せない記録は同一マシンに置き、CPU/GPUの比較をその範囲内に限定する。方式は互いに排他的ではない。 |

六方式の代表例での比較。実配置の構築、費用の一般比較、障害の保証、法・運用要件や自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html)
- [Kubernetes autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)
