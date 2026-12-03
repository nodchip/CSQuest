# ガラスを替えて光の向きを調べよう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 水平／垂直 | 直交基底に射影し、成分の絶対値の二乗から確率を得る。 |
| 斜め | 位相の違う準備を同じ基底で比較し、75・50・93.3%を照合する。 |
| 測定後 | 水平の測定結果を条件として次の分布を計算し、円偏光でも別の直交基底と比較。 |

理想光学の確率模型。実際の光子源や測定装置、未知状態の推定の技能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Learning Quantum Information](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)
- [MIT Single Photons](https://ocw.mit.edu/courses/8-422-atomic-and-optical-physics-ii-spring-2013/resources/lecture-5-single-photons-part-1/)
