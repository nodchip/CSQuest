# 見つけた失敗を、次の点検に残そう

CS2023 の FPL-Methodologies を扱う。

## 検証の根拠

固定入力の全列挙で条件の反例を探し、固定の生成手順で失敗した入力を保存して再実行する。既存の Z3 と fast-check の記録は参照できる。任意入力の探索や一般の工程へ組み込む能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Z3 Guide](https://microsoft.github.io/z3guide/)
- [fast-check reproducing failures](https://fast-check.dev/docs/tutorials/quick-start/our-first-property-based-test/)
