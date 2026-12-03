# 三つの作業台に板を送ろう

CS2023 の SF-Overview を扱う。

## 検証の根拠

- 三つの台を一拍ずつ進め、別々の板が同じ拍に作業台を占める時点を見る。
- 板の数と進め方を変え、最初の一枚と全部の板が仕上がる時間を比べる。
- 依存する二つの仕事を三方式で実行して結果を確かめる。検査を二拍にして仕上がりの間隔への影響も試す。
- 三工程・二命令の模型で、任意の依存や実機の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 3410 Pipelining and Performance](https://courses.cs.cornell.edu/cs3410/2026sp/notes/pipelining.html)
