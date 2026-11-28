# 丸い荷物が触れたときの跳ね返りを調べよう

CS2023 の GIT-Simulation を扱う。模型では球同士が触れると、先の球がゆっくり進み、奥の球に動きが伝わりました。

## 検証の根拠

- √(1+4+4)=3。距離場の標本は+1,−1。球の半径和3。反発係数0.5で速度和2、差1の解は0.5,1.5。

球、直線、同じ質量、回転と摩擦なしの例です。一般形状、連続時刻の衝突時刻、複数接触のソルバーは評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Baraff and Witkin: Physically Based Modeling](https://www.cs.cmu.edu/~baraff/sigcourse/)
