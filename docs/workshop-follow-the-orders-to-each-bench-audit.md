# 仕事に合うよう作業台へ指図を渡そう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 指図を出す | 同じ加算か合計・最大を実際に計算し、命令の出し方を比較。 |
| あまり | 10,003個を4つずつ処理し、全結果と範囲外を使おうとした回数を照合する。ClangでSSE2を使う独立実装も2,500組、端3個、全10,003個一致。 |
| 違う道 | 経路ごとに働く位置を変え、使わない位置を数える。 |
| 道具を割り当てる | 同じ足し算、別々の命令、積和で各結果と指図を表示する。 |

末尾はブラウザーの模型で安全に模擬する。実装置の命令性能・コンパイラの最適化・電力は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel 64 and IA-32 Architectures Software Developer’s Manual](https://cdrdv2-public.intel.com/671436/253665-sdm-vol-1.pdf)
- [NVIDIA CUDA Programming Model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html)
- [Google Cloud TPU Architecture](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm?hl=en)
