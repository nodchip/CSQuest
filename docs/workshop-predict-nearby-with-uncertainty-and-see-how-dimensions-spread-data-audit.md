# 近い測定から予測の値と不確かさを求めた

CS2023 の AI-ML を扱う。共分散を使う予測と不確かさを数値で求め、同じ標本が高次元では疎になる理由を判断する。

## 検証の根拠

- 一観測、事前平均0・分散1、測定誤差分散1/4、観測y=2。測定位置との共分散0.75/0で、事後平均1.2/0、分散0.55/1。次元は５の２乗25、６乗15625。

固定共分散の一観測。カーネルの推定、大規模なガウス過程、観測の選択や任意の次元への一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gaussian Processes for Machine Learning](https://gaussianprocess.org/gpml/chapters/RW2.pdf)
