# 閉じた記録所から倉の帳面を引き継ぐ

CS2023 の PDC-Communication を扱う。

## 検証の根拠

単独配置と三か所配置で代表を停止し、確認できる読み取りを比較する。過半数がある状態で更新し、残る二か所の記録を読む。過半数を失ったときは更新未確認と返し、復旧後に値を照合する。模型の失敗した更新は確定しない。合意手順の完全な再現、運用、故障時間や性能は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| etcd 3.6.16 のローカル比較 | 代替 | 公式 Windows 配布の SHA-256 を確認し、一つのメンバーと三つのメンバーを別のポートで実行。単独の停止後は読めず、三つの旧リーダー停止後は読み取り7、書き込み9、残る両メンバーで読み取り9。一つだけ残った時に11への書き込みは期限を超えた。 |

一台のマシン内の隔離したプロセスと人工の停止。物理機や拠点の障害、構成やコード作成、回復時間、性能・スケール、全ネットワークでの可用性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [etcd Clustering](https://etcd.io/docs/v3.6/op-guide/clustering/)
- [etcd API guarantees](https://etcd.io/docs/v3.6/learning/api_guarantees/)
- [etcd 3.6.16 release](https://github.com/etcd-io/etcd/releases/tag/v3.6.16)
