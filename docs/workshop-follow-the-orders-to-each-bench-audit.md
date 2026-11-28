# それぞれの計算台に注文が届きました

CS2023 の AR-Heterogeneity を扱う。同じ命令を複数の値に使う構成と、別々の命令を進める構成を、データと命令の流れで見分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実際の命令と結果の照合 | 直接 | Clang 23.1.5のSSE2でpadddを確認。10,003要素、2,500組と余り3件で全出力一致。Windowsの別スレッドは合計−194と最大43を計算して一致した。コアの配置や同時実行時刻は測定していない。 |
| 構成の図を分析する | 直接 | 共有制御、独立した制御、スカラの小さな構成図に対して、命令と入力の流れをたどり、固定選択で分類する。 |
| 設計の違いを挙げる | 代替 | レーン数、端の処理、命令の共有と分岐、適した仕事を選択する。 |

命令セット一例、構成図三つ、CPU上の固定入力。広いGPU、TPU、NPUの実機性能、任意の構成図、設計原理の自由な記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel 64 and IA-32 Architectures Software Developer’s Manual](https://cdrdv2-public.intel.com/671436/253665-sdm-vol-1.pdf)
- [NVIDIA CUDA Programming Model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html)
- [Google Cloud TPU Architecture](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm?hl=en)
