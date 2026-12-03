# 受付を通った道と、使った机を別々に数えよう

CS2023 の SE-Validation を扱う。

## 検証の根拠

固定の四入力の結果を実際に計算して、受け付けと拒否の両方を通ったか数える。机と操作による試験記録は模型。元のNode.js v26.13.1の実測では行100%のまま、分岐50%から100%に変わる結果を確認済み。全入力、別の環境、支援技術の保証は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js: Collecting code coverage](https://nodejs.org/api/test.html#collecting-code-coverage)
