# 計算台の格子から積が届きました

CS2023 の AR-Heterogeneity を扱う。表に使う値を次の積和器でも使い、準備まで含めて注文に合う道具を選べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 積和の順を調べる | 直接 | スキュー型2×2の積和をi＋j＋k＋1刻目で追い、出力19、22、43、50を別計算で照合した。 |
| GPUとCPUで行列積を照合する | 直接 | RTX 4070のWebGPUで幅2と65の整数行列積を実行し、CPUのスカラ参照実装の出力4件と4,225件に全て一致した。65の四隅は−30、10、24、46。 |
| 注文に合う機械を選ぶ | 代替 | 三つのモデル費用例で準備・転送・計算・再利用を比較し、入力の大きさに適した計算計画を選ぶ。 |

GPUとCPUで確かめたのは二つの入力に対する結果。シストリック配列は模型で、TPU・NPUの実機、浮動小数点精度や性能、実機の転送・キャッシュ・電力、別の設計提案は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google Cloud TPU Architecture](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm?hl=en)
- [W3C WebGPU Compute Pipelines](https://www.w3.org/TR/webgpu/#compute-pipelines)
