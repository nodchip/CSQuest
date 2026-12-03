# 二つの印を届けて向こうの塔に光を戻そう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 複製 | 初期状態と仮定した複製後の積状態の内積を計算して比較。 |
| 測定と補正 | 既存のteleportBranchとteleportCorrectで四結果へ補正を選び、違う補正も試す。 |
| 伝言 | 2ビットの送信前・後でできる操作と送り手の状態を表示する。 |

理想的なモデル。光子・回路の物理実験、ノイズ、任意の状態の再構成精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Teleportation](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/entanglement-in-action/quantum-teleportation)
