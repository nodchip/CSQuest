# 二つの灯りを、札の順を替えて測ろう

CS2023 の SPD-Interactive を扱う。

## 検証の根拠

- 4成分の実振幅を札の順で変換し、測定確率を計算する。固定シードの疑似乱数で十二試行の件数を取り、確率と分けて表示する。
- 途中で測定する場合と、最後だけ測定する場合の確率を比較する。

雑音のない古典シミュレーション。実機や任意の回路は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
- [IBM Quantum Learning: Quantum mechanics basics](https://quantum.cloud.ibm.com/learning/en/courses/use-a-qc-today/quantum-mechanics-basics)
