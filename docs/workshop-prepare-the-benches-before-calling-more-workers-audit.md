# 仕事を始める場所と人数を決められました

CS2023 の PDC-Programs を扱う。仕事の資源と通知先を確保し、行列に合わせて係を増減するときの制約を調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 資源と伸縮の固定模型 | 直接 | 二つの資源上限から活動2、行列15÷目標5から係3を照合した。配置できる装置の増減を係の数と区別した。 |

作業室と係の固定模型。Kubernetes の指標取得、配置、安定化設定、クラウドの料金・伸縮や複数指標は実装・評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Kubernetes の資源管理](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)
- [Horizontal Pod Autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)
