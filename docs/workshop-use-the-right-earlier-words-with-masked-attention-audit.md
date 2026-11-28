# 必要な前の言葉を選んで重ねた

CS2023 の AI-NLP を扱う。参照位置を選び、得点の正規化から値を求め、層の役割を決める。

## 検証の根拠

- 得点はスケーリング済み。未来を除いた softmax(ln(3),0)=(3/4,1/4)、値8。層の部品は原論文で照合。

得点と値を固定。行列・埋込み、学習、計算量、精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Transformer 原論文](https://arxiv.org/abs/1706.03762)
