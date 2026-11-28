# 庭の制御、記録の受付、音の装置で必要な機能を選ぶ

CS2023 の OS-Purpose を扱う。既存の105番・383番・674番を組み合わせて、共通機能・用途ごとの処理・起動の役割をつなげる。用途別サービスはカーネル内の機能そのものと限らない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 用途、起動とサービス | 代替 | 用途別の処理を選ぶ。既存の起動模型で起動係、中心部と版の正常・異常を照合する。 |
| 使い方と効率 | 代替 | 装置待ちの別作業の0/3刻と、共通窓口に新しい装置の担当を付けた場合の動作を選ぶ。 |

実装置の起動手順や実OSの用途別性能を評価しない。どの機能を取り入れるか、何が便利になるかは固定事例で扱う。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Device Model Overview](https://docs.kernel.org/driver-api/driver-model/overview.html)
- [NIST SP 800-193 Platform Firmware Resiliency Guidelines](https://csrc.nist.gov/pubs/sp/800/193/final)
