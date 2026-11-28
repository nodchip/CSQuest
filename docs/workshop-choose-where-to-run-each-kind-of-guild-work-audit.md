# 仕事ごとに合う計算の置き場所を決められました

CS2023 の PDC-Algorithms を扱う。機密の条件と各仕事の形から、どこに置くかを選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の条件に対する照合 | 代替 | 六方式を固定した役割に分け、外に出せない記録は同一マシンに置き、CPU/GPUの比較をその範囲内に限定する。方式は互いに排他的ではない。 |

六方式の代表例での比較。実配置の構築、費用の一般比較、障害の保証、法・運用要件や自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html)
- [Kubernetes autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)
