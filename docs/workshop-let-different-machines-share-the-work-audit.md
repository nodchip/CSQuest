# 違う計算台に仕事を分ける

CS2023 の AR-Logic を扱う。一つの部品内で複数の値を処理できる条件と、異なる部品の間で処理を重ねる条件を比べる。データの依存と受け渡しをスケジュールに入れる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一つのCPU内の並行性 | 直接 | Clang 23.1.5、x86_64-w64-windows-gnu、-O3 -march=x86-64。独立した整数加算は幅4、paddd。前の出力を使うループはベクトル化されず。実行ファイルで両方の12要素を別の参照計算と照合。 |
| CPUとGPUの受け渡し | 代替 | 独立した注文を別領域で重ね、転送を含む7刻とCPU単独4刻の仮定で条件を選ぶ。 |

コンパイラーの観察は固定の整数演算とターゲットに限定。GPUの時刻は模型で実機測定ではない。一般の並列変換、性能設計、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Auto-Vectorization](https://llvm.org/docs/Vectorizers.html)
- [NVIDIA CUDA Asynchronous Execution](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/asynchronous-execution.html)
