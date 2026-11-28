# 二つの出口で規則を見分けられました

CS2023 の AR-Quantum を扱う。問い合わせで得た位相を合わせ、規則を見分ける出口を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 変換と測定を照合 | 直接 | 四つの一ビットの符号と、PythonのWalsh変換で三ビットの一定2例、平衡1例の分布を照合。平衡例は001、011、101、111が各1/4。 |
| 干渉の役割を説明 | 代替 | 符号で返される段階と、振幅を合成して一つの判定を読み出す段階を区別する。 |

約束を満たす固定規則。実機、一般の問い合わせの費用、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Deutsch–Jozsa](https://eu-de.quantum.cloud.ibm.com/learning/en/courses/fundamentals-of-quantum-algorithms/quantum-query-algorithms/deutsch-jozsa-algorithm)
- [MIT Mach-Zehnder Interferometers](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/resources/mach-zehnder-interferometers-and-beam-splitters/)
