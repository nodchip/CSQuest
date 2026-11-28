# 三つのゲートで光の答えを選べました

CS2023 の AR-Quantum を扱う。三つのゲートの作用を使って振幅を順に変え、複素数でも最後の結果を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 複素振幅を独立照合 | 直接 | Pythonの行列積で3/5、4i/5への各ゲートの作用、確率和と二回適用を確認。入力0のH→Z→Hは1、H→X→Hは0と照合した。 |
| 操作順を読む | 直接 | 三種類の有限の操作列から、途中の位相と最後の測定の関係を選ぶ。 |

三種類の理想ゲートと固定入力。任意回路を選ぶ能力、物理実装、雑音、一般の行列計算の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Single Systems](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information)
