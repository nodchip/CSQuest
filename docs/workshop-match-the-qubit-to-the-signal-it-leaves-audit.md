# 五つの量子ビットを信号で見分けられました

CS2023 の AR-Quantum を扱う。実装ごとの物理量から観測の信号を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実装と読み出しの例 | 直接 | 五方式の例をIBM、NIST・研究者の一次資料、MITの光学資料で照合した。 |
| 較正に使う値を選ぶ | 代替 | 各200回の読み取りから20/200、30/200を区別し、欠測の扱いを選ぶ。 |

代表的な五方式と固定の測定値。実機性能の比較や自由な列挙は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Running Quantum Circuits](https://quantum.cloud.ibm.com/learning/en/courses/quantum-computing-in-practice/running-quantum-circuits)
- [NIST Trapped Ion Readout](https://www.nist.gov/publications/state-readout-trapped-ion-qubit-using-trap-integrated-superconducting-photon-detector)
- [NIST Optical Tweezers](https://www.nist.gov/publications/single-atom-trapping-metasurface-lens-optical-tweezer)
- [Silicon Spin Readout](https://www.nature.com/articles/s41565-019-0488-9)
- [MIT Single Photons](https://ocw.mit.edu/courses/8-422-atomic-and-optical-physics-ii-spring-2013/resources/lecture-5-single-photons-part-1/)
