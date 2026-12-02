# 色札と鏡の展示を仕上げる

CS2023 の PDC-Programs を扱う。

## 検証の根拠

全地点を通る条件、特定の前後関係の条件を別々に適用して色札を絞る。実数の二成分をアダマール変換し、途中測定なしと測定結果を平均する場合で出口の確率を求める。出発点を固定した順列の件数と、一回の読み出しで得る結果の数を別々に数える。紙の札と理想化した確率模型を扱う。物理実装、測定誤り、実機性能や計算量の一般比較は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 候補の絞り込み | 直接 | 紙の札に抽象的な地点だけを記録する教材。全四地点と B→C の条件を満たす候補は甲のみ。 |
| 干渉 | 直接 | Hを続けて二回行うと恒等演算 H²=I になるので、初期値0から測定結果0が確実に得られる理想例。 |

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Adleman 1994 の研究概要](https://pubmed.ncbi.nlm.nih.gov/7973651/)
- [IBM Quantum HGate](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.HGate)
