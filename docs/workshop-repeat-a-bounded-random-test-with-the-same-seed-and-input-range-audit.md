# くじで席の受付を試し、閉じた回をもう一度調べよう

CS2023 の SE-Validation を扱う。

## 検証の根拠

ゲームでは整数だけの小さな疑似乱数生成規則で、開始印6・7と設定範囲から列をその場で計算する。過去のPython Random(113) / Random(114)の参照例とは実装が異なる。受付に届いた具体的な値と結果を残し、遊びの範囲外の入力、すべての入力列、暗号用途の乱数は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python: Notes on Reproducibility](https://docs.python.org/3/library/random.html#notes-on-reproducibility)
