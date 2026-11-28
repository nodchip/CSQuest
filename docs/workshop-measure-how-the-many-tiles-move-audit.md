# たくさんの札を運ぶ時間と電力を測る

CS2023 の AR-Performance-Energy を扱う。測る仕事を揃え、実行時間と電力を別々に測る。図の軸と実際に得た点を対応させ、測定条件の中で違いを説明する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実機のベンチマーク | 直接 | ローカルEdge WebGPU RTX 4070で4,194,304要素の加算、全出力を検査。128連続・256連続・256飛び飛び（奇数513の置換）。16 dispatchずつ～2.6秒、GPU時間の中央値、nvidia-smiのボード瞬間電力を150ms間隔で採取・各回13〜14点。実験を2回反復。 |
| 時間と電力の散布図 | 実証付き代替 | 二つの軸と同じ実行の点の組を選び、既存の図と対応する表で照合。CPU・周辺機器全体の電力や測定設計の自由記述は扱わない。 |

一機種と固定入力の短い二反復。GPU時間は各バッチ16実行の平均時間を求め、その中央値。転送を除く。GPUボード平均は重なり得る他の仕事と標本誤差を含み、機器全体や壁で測った消費とは異なる。自由な計測計画や実験結果の一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C WebGPU](https://www.w3.org/TR/webgpu/)
- [NVIDIA SMI GPU Power Readings](https://docs.nvidia.com/deploy/nvidia-smi/index.html)
- [NVIDIA CUDA Best Practices Guide](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)
