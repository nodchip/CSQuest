# 記録所が止まっても、安全に帳面を引き継げました

CS2023 の PDC-Communication を扱う。複製した帳面に切り替え、代表停止後と過半数喪失後に何ができるかを確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| etcd 3.6.16 のローカル比較 | 代替 | 公式 Windows 配布の SHA-256 を確認し、一つのメンバーと三つのメンバーを別のポートで実行。単独の停止後は読めず、三つの旧リーダー停止後は読み取り7、書き込み9、残る両メンバーで読み取り9。一つだけ残った時に11への書き込みは期限を超えた。 |

一台のマシン内の隔離したプロセスと人工の停止。物理機や拠点の障害、構成やコード作成、回復時間、性能・スケール、全ネットワークでの可用性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [etcd Clustering](https://etcd.io/docs/v3.6/op-guide/clustering/)
- [etcd API guarantees](https://etcd.io/docs/v3.6/learning/api_guarantees/)
- [etcd 3.6.16 release](https://github.com/etcd-io/etcd/releases/tag/v3.6.16)
