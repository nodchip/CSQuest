# 同じ仕事に必要な受け渡しが減りました

CS2023 の AR-Heterogeneity を扱う。記憶を置く場所により、別装置との受け渡し回数と接続先の遅延が変わることを調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| GPUとCPU間の受け渡しを照合する | 直接 | RTX 4070・Edge WebGPUで16,384要素に7を三回加え、毎回の読戻しと中間結果をGPUで再利用する2方式で全出力一致、端21と50。操作上の送受信6対2、量384 KiB対128 KiBを確認。 |
| 記憶の配置ごとの遅延 | 直接 | 近接70 ns、遠隔130 nsとした逐次読込みの模型で6回の合計420、540、780 nsを別々に照合する。 |
| 装置ごとに効果を示す | 代替 | 帯域と遅延を区別し、結果と送受信の回数を揃えて観測する方法を選ぶ。 |

送受信量はAPI上のデータの大きさで、物理バス上の通信量や実効帯域は測っていない。GPU一台と逐次アクセスの固定模型。任意の異種OS構成や実測計画の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA Unified and System Memory](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/understanding-memory.html)
- [NVIDIA CUDA Unified Memory](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/unified-memory.html)
- [W3C WebGPU buffer usages](https://www.w3.org/TR/webgpu/#buffer-usage)
