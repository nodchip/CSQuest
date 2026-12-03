# 二つの塔から届いた光の印を比べよう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| ベル状態 | 既存のrunBellGatesで四状態を作り、直線・斜めの組の確率を計算。 |
| CHSH | 各設定の理想相関と古典16通りを計算し、勝率を比較。 |
| 周辺分布 | 左の基底や反転を変え、右だけの確率と結合確率を計算。 |

理想状態の模型。実験のノイズ、装置の較正、統計的な検定や実機での非局所性は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum CHSH Game](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/entanglement-in-action/chsh-game)
- [IBM Quantum Multiple Systems](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information)
