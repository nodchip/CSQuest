# 小さな仕事とまとめた計算で、装置の選び方を変えた

CS2023 の AI-ML を扱う。資料の量と並列化を比べてGPU・TPUなどを選び、転送と品質を含む評価を行う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| G | P | U | の | 転 | 送 | を | 減 | ら | す | 観 | 点 | は | N | V | I | D | I | A | の | 技 | 術 | 文 | 書 | 、 | T | P | U | の | 行 | 列 | 演 | 算 | 器 | は | G | o | o | g | l | e |   | C | l | o | u | d | の | 資 | 料 | を | 参 | 照 | 。 | 架 | 空 | の | 試 | 験 | は | １ | 件 | G | P | U |   | . | 1 | + | . | 8 | = | . | 9 |   | m | s |   | と | C | P | U |   | . | 7 | 、 | 2 | 0 | 件 | G | P | U |   | 2 | + | . | 8 | = | 2 | . | 8 |   | m | s |   | と | C | P | U |   | 1 | 0 | 。 |

性能値は固定例。実機のベンチマーク、費用や省電力、装置の世代、数値誤差の測定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA CUDA Best Practices Guide](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)
- [Google Cloud TPU の構成](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm)
