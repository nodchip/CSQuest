# 帳面が答えられない原因と、復旧の条件を見つけました

CS2023 の PDC-Evaluation を扱う。失敗した時の応答数を調べ、構成を変えた後も正常時と停止時の読み書きを確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じローカル実験の障害診断 | 代替 | etcdの単独停止では読取りが失敗。3プロセスで旧リーダー停止後、健康確認と値7の取得、9への更新・両残存メンバーでの確認に成功。1/3になると新しい更新は期限を超えた。 |

ローカルの固定構成と人工の停止。複数地域、無関係な通信障害、別のデータ破損、実務の修正、実時間の可用性の評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [etcd clustering](https://etcd.io/docs/v3.6/op-guide/clustering/)
- [etcd API guarantees](https://etcd.io/docs/v3.6/learning/api_guarantees/)
