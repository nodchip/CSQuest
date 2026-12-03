# 巻物を取り寄せる待ち時間を減らそう

CS2023 の SF-Evaluation を扱う。

## 検証の根拠

棚を二組で試し、四回の読み取りを一回ずつ実行する。前の値が必要な二つの仕事を待機・転送の方式を変えて実行し、青の数と完了時間を比較する。手元から順に探して遠い倉まで進む場合と、途中で見つかる場合を操作する。千件の固定模型で高費用の経路が平均へ与える影響を調べる。実機の記憶階層や性能を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Operating Systems: Three Easy Pieces](https://research.cs.wisc.edu/wind/OSTEP/)
- [Cornell CS3410 Pipelining and Performance](https://courses.cs.cornell.edu/cs3410/2026sp/notes/pipelining.html)
