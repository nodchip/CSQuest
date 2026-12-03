# 細い札でも数が伝わるか試そう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 足し算 | 型付き配列で同じ8数を32バイトと8バイトに写し、四つの出力を照合する。 |
| 二回の測定記録 | GPU時間、ボード電力、二回のエネルギーを既存の実測記録から条件別に読む。 |
| 見積もり | 推定値からそれぞれの記録の割合を計算する。 |
| 縮尺 | 0.01、0.025で丸めと範囲の上限による誤差を再計算する。 |

実測は一台・二反復の既存RTX 4070記録。手元の操作で新しいGPU計測をしない。カーネル単独の積算エネルギー、自由な測定計画、量子化した学習済みモデルの精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA System Management Interface, GPU power readings](https://docs.nvidia.com/deploy/nvidia-smi/index.html)
- [ONNX Runtime Quantize ONNX models](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)
- [W3C WGSL unpack4xI8](https://www.w3.org/TR/WGSL/#unpack4xI8)
