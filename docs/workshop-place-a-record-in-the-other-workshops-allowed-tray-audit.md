# 離れた工房の決められた場所に記録を置けました

CS2023 の PDC-Communication を扱う。許可する範囲を決めて転送し、相手に届くことと処理されることを区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有メモリの模倣と転送 | 直接 | 既存の RDMA と分散共有メモリの依頼の固定検証を参照。今回の範囲 (44〜47 は可、46〜49 は不可) と処理通知を別に照合した。 |

固定の模式例。RDMA 機器や接続の構築、プロトコル個別の保証、障害、実際の速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA RDMA Aware Networks Programming](https://docs.nvidia.com/rdma-aware-networks-programming-user-manual-1-7.pdf)
