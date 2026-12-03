# 返事の違いで光が出る出口を見分けよう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 二つの道 | 既存のdeutschTraceで四関数の位相と出口を比較。 |
| 八つの道 | 三ビットの固定関数から振幅を計算し、一定と均等の出力を照合。 |
| 読む段階 | 準備、符号付け、合成の前後の000と他の値の個数を比べる。 |

約束付きの固定例。一般の量子計算の高速化や実機での実験は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Deutsch–Jozsa](https://eu-de.quantum.cloud.ibm.com/learning/en/courses/fundamentals-of-quantum-algorithms/quantum-query-algorithms/deutsch-jozsa-algorithm)
- [MIT Mach-Zehnder Interferometers](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/resources/mach-zehnder-interferometers-and-beam-splitters/)
