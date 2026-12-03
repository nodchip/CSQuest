# 言葉を見ながら下絵の灯りを描こう

CS2023 の AI-SEP を扱う。

## 検証の根拠

Rombachらの潜在拡散とStable Diffusion v1-4の資料を参照。2値softmaxと加重混合を実行し、位置と明るさを描画する。実際の生成、ことばと色が一致する度合いの評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stable Diffusion v1-4 モデルカード](https://huggingface.co/CompVis/stable-diffusion-v1-4)
- [潜在拡散の原論文](https://arxiv.org/abs/2112.10752)
