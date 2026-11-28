# 二つの台で同じ記録を読めました

CS2023 の AR-Heterogeneity を扱う。現在の値を使う仕組み、操作を安全な順に進める仕組み、データ配置の負担を分けて調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一貫性の状態をたどる | 直接 | 二つの台の4操作をPythonで検査し、EI・SS・MI・SSと、操作した側の値7・7・14・14を照合した。 |
| 無関係な値の配置と負担 | 直接 | 交互8回の書込みを、同じ行と別の行で比べた。初回取得を除いた持ち主交代の数を7回対0回と独立照合した。 |
| 課題と対処を区別する | 代替 | 古いコピー、合計の欠落、多いキャッシュ通信に対する三つの対処と、装置間の引渡しを選ぶ。 |

二つの台で行う固定の簡略MESIと転送の例。実機の専用命令・プロトコル全体、コヒーレンストラフィックの性能計測、任意の並行プログラムの自由説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel Faster Core-to-Core Communications](https://www.intel.com/content/www/us/en/developer/articles/technical/fast-core-to-core-communications.html)
- [Linux Kernel False Sharing](https://www.kernel.org/doc/html/latest/kernel-hacking/false-sharing.html)
- [NVIDIA Unified Memory](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/unified-memory.html)
