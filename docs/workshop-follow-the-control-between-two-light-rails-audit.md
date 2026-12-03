# 左右どちらの光を見張り役にするか試そう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 積状態 | 左右の積で四つの成分を作り、確率と振幅を比較する。 |
| 制御 | 既存のapplyBellGateで向きを変えたCNOTを実行し、出力の札を確認。 |
| つながり | 左H、CNOTと制御Zの後のベクトルから、二基底で相関を計算。 |

二量子ビットの理想模型。実際の結合機構、信号の検出や機器のエラーは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Multiple Systems](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information)
