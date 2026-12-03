# 四つの台で数を渡しながら札を重ねよう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 時刻を進める | 該当刻だけ値を掛けて足し、右下の部分和18と最終50を確認。 |
| 再利用 | 外の棚を読む回数と、四つの台を使用したのべ刻を比較。 |
| 全件一致 | 2と65の行列幅で、参照の和とタイル分割の別実装を全件照合する。幅65の四隅−12、−268、−29、−81もPythonで照合した。 |
| 費用 | 1枚と10枚の準備と計算を、既存の時間模型から計算する。 |

既存のWebGPUとCPUの全件照合に追加した別入力の模型。TPUの実時間や物理的な帯域・電力は測定しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google Cloud TPU Architecture](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm?hl=en)
- [W3C WebGPU Compute Pipelines](https://www.w3.org/TR/webgpu/#compute-pipelines)
