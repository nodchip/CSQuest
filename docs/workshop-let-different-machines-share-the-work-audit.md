# 二つの計算台で注文をさばこう

CS2023 の AR-Logic を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 要素の依存 | 四枚の札で独立加算と直前の出力を使う加算を比べる。後者を同じ刻に進めると後続は待ち、順に進めると2、7、8、12になる。 |
| 計算の束 | 一枚ずつ通す台と四枚を束ねられる台で、処理をする数と見本に合う出力を別々に確かめる。従来の実際のコンパイラー検証は以下に残す。 |
| 計算台間の順番 | 先に合計を出す試行と使っている盆を使い回す試行は止める。別の盆では独立した注文を準備でき、最初の答えは6刻に届いて7刻に仕上がる。 |
| 注文にかかる時間 | 二枚なら木の台4刻・銀の台経由7刻、十六枚では18刻・9刻。受渡しを含む想定で、実機性能ではない。 |

従来の検証では Clang 23.1.5、x86_64-w64-windows-gnu、-O3 -march=x86-64 を使った。独立な整数加算はベクトル幅4と paddd を確認し、直前の出力を使うループはベクトル化されなかった。両方の12要素を参照計算と照合した。任意の並列変換、実機性能や自由な性能設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Auto-Vectorization](https://llvm.org/docs/Vectorizers.html)
- [NVIDIA CUDA Asynchronous Execution](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/asynchronous-execution.html)
