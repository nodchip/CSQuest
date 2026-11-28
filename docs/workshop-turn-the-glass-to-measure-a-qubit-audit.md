# 光子を測る向きを使い分けられました

CS2023 の AR-Quantum を扱う。光子の偏光を別々の基底で測り、振幅、確率、結果が出た後の状態を使い分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 測定基底と振幅を照合 | 直接 | Pythonの複素内積で、二つの状態と円偏光を三種類の基底で照合した。斜めの確率、一つの結果に条件付けた次の測定を比較する。 |
| 確率を説明する | 代替 | 位相の違いと同一基底での同じ分布、別の基底での違いを固定選択で説明する。 |

理想的な二準位の純粋状態と射影測定の模型。実際の光子検出は方式によって光子を失う。実機や一般の測定器の設計、自由な議論は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Learning Quantum Information](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)
- [MIT Single Photons](https://ocw.mit.edu/courses/8-422-atomic-and-optical-physics-ii-spring-2013/resources/lecture-5-single-photons-part-1/)
