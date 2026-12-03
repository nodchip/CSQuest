# 古い写しを新しい札に取り替えよう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 写しの状態 | 二人で同じ数を読み、古い写しを無効にする場合と残す場合を操作する。 |
| 受け渡し | 書込み、送信、受信、読込みの順を変えて7・14を確認する。 |
| 偽共有 | 二つの独立した値を同じ単位または別々に置き、所有の交代を数える。 |
| 更新の競合 | 同じ値に二人が加算する順を変え、8と9を区別する。 |

二台と一つのキャッシュラインに絞った模型。実際の一貫性プロトコルの細部、異なるハードウェアでのストレス試験や性能測定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel Faster Core-to-Core Communications](https://www.intel.com/content/www/us/en/developer/articles/technical/fast-core-to-core-communications.html)
- [Linux Kernel False Sharing](https://www.kernel.org/doc/html/latest/kernel-hacking/false-sharing.html)
- [NVIDIA Unified Memory](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/unified-memory.html)
