# 描いている場所から、文の必要な語を参照した

CS2023 の AI-SEP を扱う。潜在表現から画像への流れを読み、文の条件付けを attention で計算し、結果を照合する。

## 検証の根拠

- Stable Diffusion v1-4 のモデルカードで、テキストエンコーダ出力を潜在拡散の U-Net にクロスアテンションで渡す流れを確認。教材計算は softmax(ln2,0)=(2/3,1/3)、値6。

少数の値の固定模型。モデルの実行、重みの解釈の十分性、実用の精度や計算量は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stable Diffusion v1-4 モデルカード](https://huggingface.co/CompVis/stable-diffusion-v1-4)
- [潜在拡散の原論文](https://arxiv.org/abs/2112.10752)
