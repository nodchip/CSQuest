# 札を置く棚を替えて読みに行く回数を測ろう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 札の読み方 | 同じ32個の加算で順番と組の人数を変え、全出力と組ごとのアクセスの単位数を計算する。 |
| 実測の読み取り | 既存のGPU測定の二回分を、時間と平均ボード電力の組で比較する。ゲームの実行で測り直した値ではない。 |
| 散布図 | 選んだ実測点の時間を横、電力を縦に描く。値をテキストでも確認できる。 |
| 適用範囲 | 測定で観察したボードと、外部の装置を含めた量を区別する。 |

一台の機器と決めた条件の実測例。ゲーム内の小さなメモリ模型はハードウェアのトランザクションを再現するものではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C WebGPU](https://www.w3.org/TR/webgpu/)
- [NVIDIA SMI GPU Power Readings](https://docs.nvidia.com/deploy/nvidia-smi/index.html)
- [NVIDIA CUDA Best Practices Guide](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)
