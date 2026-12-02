# 手が空くまでに作業場を整える

CS2023 の PDC-Programs を扱う。

## 検証の根拠

計算席・机の利用量を持ち場数から計算し、受け渡し先を指定して始める。15件を現在の2人と増員後の3人で比較し、呼んだ時と到着した時を区別する。待ち件数が15→4→15と揺れる例で、毎回と連続観測での配置変更計画を比較する。実環境での容量計画、帰還制御の調整、準備時間の推定は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Kubernetes の資源管理](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)
- [Horizontal Pod Autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)
