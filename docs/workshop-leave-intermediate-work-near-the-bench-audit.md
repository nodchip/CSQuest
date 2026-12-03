# 途中の札を作業台の近くに残そう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 名前と置き場 | 同じオブジェクトと写し、遠隔アクセスの読み出しを比べる。 |
| 三回の加算 | 16,384個を実際にコピー、加算し、送受信数と全結果を照合する。 |
| 逐次の読込み | 六回の近接・遠隔の所要時間を足し、420・540・780を確かめる。 |
| 転送時間 | はじめに待つ刻と全件の所要時間を基に帯域にあたる量を計算する。 |

元のRTX 4070・Edge WebGPUで同じ件数の出力と操作上の送受信数を照合済み。ブラウザーの模型は物理バス・実効帯域の新しい測定や自由な実験計画を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA Unified and System Memory](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/understanding-memory.html)
- [NVIDIA CUDA Unified Memory](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/unified-memory.html)
- [W3C WebGPU buffer usages](https://www.w3.org/TR/webgpu/#buffer-usage)
