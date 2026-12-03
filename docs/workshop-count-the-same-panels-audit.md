# 板を分けても同じ合計にしよう

CS2023 の SF-Foundations を扱う。

## 検証の根拠

六枚を1枚ずつ処理し、各担当に割り振って同じ計算を行い、部分結果を合わせる。早く合算すると未処理の板が残る。模型で人数と仕事量の違いを試し、元の実測は解説に残す。実際の並列実行の記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
