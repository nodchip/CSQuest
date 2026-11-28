# 当たりの棚に届きやすくなりました

CS2023 の AR-Quantum を扱う。当たりの割合に合う反復回数を選び、出た値と費用を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 位相、振幅、反復ごとの確率 | 直接 | 四候補の平均と反転、(16,1)、(16,4)、(64,4)の角度式を0～4反復で独立に照合した。 |

理想的な小さい候補集合。未知の当たり数を推定する方法、実機の実時間や雑音、オラクル実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Grover Original Paper](https://arxiv.org/abs/quant-ph/9605043)
- [IBM Quantum Choosing Iterations](https://quantum.cloud.ibm.com/learning/en/courses/fundamentals-of-quantum-algorithms/grover-algorithm/number-of-iterations)
