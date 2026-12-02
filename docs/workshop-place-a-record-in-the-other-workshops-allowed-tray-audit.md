# 隣の工房の受け皿へ記録を届ける

CS2023 の PDC-Communication を扱う。

## 検証の根拠

目盛り44〜47へ書く場合と許可境界を越える場合、閲覧専用の棚へ置こうとする場合を比較し、拒否時は受け皿を変更しない。到着、通知、受取側での処理を別々に進める。同じ名前の帳面を読み、写しの反映前後を比べる。実RDMA機器やプロトコルの保証、障害や性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有メモリの模倣と転送 | 直接 | 既存の RDMA と分散共有メモリの依頼の固定検証を参照。今回の範囲 (44〜47 は可、46〜49 は不可) と処理通知を別に照合した。 |

固定の模式例。RDMA 機器や接続の構築、プロトコル個別の保証、障害、実際の速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA RDMA Aware Networks Programming](https://docs.nvidia.com/rdma-aware-networks-programming-user-manual-1-7.pdf)
