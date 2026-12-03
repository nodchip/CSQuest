# 札の仕事を二つの台に分けよう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 流れの分類 | 指図とデータをそれぞれ一つ・二つにし、独立した係で加算や倍にする結果を調べる。MISDを含む有限の模式例。 |
| SIMDと端の処理 | 1、2、3、4、5には17を足し、最後の一枚を処理するか、関係ない枠に触れないかを調べる。 |
| 別々の作業 | 色の結果18、19、20、21と在庫23を一人ずつまたは両方の係から受け取る。 |
| SIMTの分岐 | 既存の紋章モデルで、組を変えて仕上がり8個と、作業回数4・2、手が空く時間を比べる。 |

Clang の整数加算のベクトル化と、二つの Node worker_threads の独立した確認を教材の根拠として残す。ゲームの作業時間は模型で、実機のSIMT性能、物理コアや任意の分類を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Flynn Some Computer Organizations and Their Effectiveness](https://doi.org/10.1109/TC.1972.5009071)
- [LLVM Auto-Vectorization](https://llvm.org/docs/Vectorizers.html)
- [NVIDIA Advanced Kernel Programming](https://docs.nvidia.com/cuda/cuda-programming-guide/03-advanced/advanced-kernel-programming.html)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
