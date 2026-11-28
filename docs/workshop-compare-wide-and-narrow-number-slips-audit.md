# 小さな記録で同じ答えが出ました

CS2023 の AR-Performance-Energy を扱う。同じ加算の入力を圧縮し、正しさを全件で確かめた上で、ボード全体の消費を一回分に換算した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実GPUで32ビットと8ビットを測る | 直接 | RTX 4070・Edge WebGPUで、範囲内の整数を使う加算で4,194,304出力を全件照合した。32ビット浮動小数点入力64 MiB、符号付き8ビットの入力16 MiB、両方式の出力16 MiB。8ビット入力は展開し、広い整数の加算を実行。 |
| 実測値からエネルギーを読む | 代替 | 各約2.6秒を二回。瞬時のボード電力を150 ms間隔で各13点取得し、標本の平均W×区間の秒数÷完了ディスパッチ回数で推定した。一回目は27.716 mJと13.264 mJ、二回目は28.298 mJと12.886 mJ。GPUタイムスタンプの中央値は別指標。 |
| 範囲外の値を調べる | 直接 | 縮尺0.01と0.025、零点0、符号付き8ビットで、小数の刻みと範囲の二つの誤差を比較。 |

実測は1台・2反復。ボード全体の電力の標本平均はアイドルなどを含み、カーネルだけの積算エネルギーや計算器の精度別の消費ではない。プレイヤー自身の装置や実験の設計、学習済みモデルの精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA System Management Interface, GPU power readings](https://docs.nvidia.com/deploy/nvidia-smi/index.html)
- [ONNX Runtime Quantize ONNX models](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)
- [W3C WGSL unpack4xI8](https://www.w3.org/TR/WGSL/#unpack4xI8)
