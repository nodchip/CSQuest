# 同じ作業をまとめる台と、別々に進める台

CS2023 の AR-Assembly を扱う。並行な処理は、命令の流れとデータの流れの組み合わせで捉える。使う装置の構成と、仕事の依存関係を確認して使い分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令とデータの流れを区別 | 代替 | SISD、SIMD、MISDの模式例、MIMD、GPU SIMTのプログラム上の違いを固定例で分類する。 |
| 動く環境の例 | 直接 | 前の確認でClang x86-64のpadddで4要素SIMDを確認。別のNode worker_threads 2本で色の注文18/19/20/21と在庫23、別スレッドIDを確認。 |

固定の処理と選択による分類。実行したスレッドの物理コア、重なった時間、SIMTプログラムの実機測定、一般の性能や自由な分類を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Flynn Some Computer Organizations and Their Effectiveness](https://doi.org/10.1109/TC.1972.5009071)
- [LLVM Auto-Vectorization](https://llvm.org/docs/Vectorizers.html)
- [NVIDIA Advanced Kernel Programming](https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
