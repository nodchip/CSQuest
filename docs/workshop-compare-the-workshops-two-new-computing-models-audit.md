# 二つの新しい計算方法の違いを伝えられました

CS2023 の PDC-Programs を扱う。候補を条件で絞る方式と、振幅が干渉する計算を、それぞれの模型で区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 候補の絞り込み | 直接 | 紙の札に抽象的な地点だけを記録する教材。全四地点と B→C の条件を満たす候補は甲のみ。 |
| 干渉 | 直接 | Hを続けて二回行うと恒等演算 H²=I になるので、初期値0から測定結果0が確実に得られる理想例。 |

道の候補は紙の模型。資料は分子計算の研究例の概要に限る。物理実装、測定途中の誤り、実機の性能や計算量の比較は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Adleman 1994 の研究概要](https://pubmed.ncbi.nlm.nih.gov/7973651/)
- [IBM Quantum HGate](https://quantum.cloud.ibm.com/docs/en/api/qiskit/qiskit.circuit.library.HGate)
