# 順に覚える方法と、離れた札を見る方法を比べた

CS2023 の AI-ML を扱う。同じ系列に再帰の更新と直接の参照を使い、生成する場合にどこで使うか比べる。

## 検証の根拠

- 状態 h=0.5h+x で (2,0,0)→0.5、(0,2,0)→1。attention は未来をマスクし、softmax(0,ln3)=(1/4,3/4)、加重値7。

固定数値のみ。実モデルの学習、計算量や長文性能の評価は行わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Transformer 原論文](https://arxiv.org/abs/1706.03762)
