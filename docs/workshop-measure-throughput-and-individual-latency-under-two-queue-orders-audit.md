# 先に来た人と後から来た人の待ち時間を比べよう

CS2023 の SE-Validation を扱う。

## 検証の根拠

到着時刻と処理時間から完了時刻を順に計算し、各人のレイテンシー、同一窓の完了数、未完了の人を確認する。到着が続く場合の最悪時間は推定しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SE-Validation 対応表](coverage-se-validation.md)
