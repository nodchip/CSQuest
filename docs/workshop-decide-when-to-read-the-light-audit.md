# 光を見る刻と向きを変える刻を選ぼう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 正規化 | 実部と虚部を含む成分の二乗和を計算する。 |
| 可逆性 | H、位相とその逆を適用し、同じ状態に置き換える操作と比較。 |
| 射影 | 中間に0を得た状態と条件を置かない状態で、続く測定の分布を計算する。 |

理想の状態・測定模型。実際の読み取りやノイズ、任意の測定モデルの検証は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Single Systems](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)
