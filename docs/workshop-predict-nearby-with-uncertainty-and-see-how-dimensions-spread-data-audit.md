# 薬草園の草むらの明るさを調べよう

CS2023 の AI-ML を扱う。共分散を使う予測と不確かさを数値で求め、同じ標本が高次元では疎になる理由を判断する。

## 検証の根拠

- 一観測、事前平均0・分散1、測定誤差分散1/4、観測y=2。測定位置との共分散0.75/0で、事後平均1.2/0、分散0.55/1。次元は５の２乗25、６乗15625。

固定共分散の一観測。カーネルの推定、大規模なガウス過程、観測の選択や任意の次元への一般化は評価しない。

## 操作型での確認

共分散 k(d)=max(0,1−d/4) と、事前平均0・分散1を使う一観測のガウス過程回帰を計算する。観測誤差の分散0.25と1を比べる。見込みの幅には予測対象の標準偏差を使い、測定の誤差自体は加えない。区分の例は固定乱数で生成した100件を同じ順序で２次元・６次元に仕分ける。現実の明るさを学習したり、測定モデルの妥当性を検証したりする課題は扱わない。[Gaussian Processes for Machine Learning](https://gaussianprocess.org/gpml/chapters/RW2.pdf)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gaussian Processes for Machine Learning](https://gaussianprocess.org/gpml/chapters/RW2.pdf)
