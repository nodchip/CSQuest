# 札の束を三つの計算台に流そう

CS2023 の AI-ML を扱う。資料の量と並列化を比べてGPU・TPUなどを選び、転送と品質を含む評価を行う。

## 検証の根拠

- GPUの転送を減らす観点はNVIDIAの技術文書、TPUの行列演算器はGoogle Cloudの資料を参照。架空の試験は１件GPU .1+.8=.9 ms とCPU .7、20件GPU 2+.8=2.8 ms とCPU 10。

性能値は固定例。実機のベンチマーク、費用や省電力、装置の世代、数値誤差の測定は評価しない。

## 操作型での確認

準備・移動と処理を加算する架空の時間モデルを使い、対応外の処理、束の大きさによる逆転、掛け算の入力を丸めた出力差を別々に計算する。実機の比較には、処理、入力の量、数値形式、成果物をそろえた測定が必要。[In-Datacenter Performance Analysis of a Tensor Processing Unit](https://arxiv.org/abs/1704.04760)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NVIDIA CUDA Best Practices Guide](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)
- [Google Cloud TPU の構成](https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm)
