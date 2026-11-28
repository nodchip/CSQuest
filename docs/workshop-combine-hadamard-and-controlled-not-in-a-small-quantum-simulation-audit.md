# 二つの量子ビットで、測るときの組み合わせを調べよう

CS2023 の SPD-Interactive を扱う。学院は00と11だけが現れる試験を残し、何回観測した結果かも記しました。

## 検証の根拠

- ゲートを通る順番。初期／00、Hを最初に／最初の目盛りで０と１の振幅が等しくなる、制御NOT／最初が１の成分で、二つ目も１になる。
- 測らずに続ける操作。Hを一度／０と１が各1/2、Hを二度／最後に測ると０が確率１、試行の集計／各試行は一つの結果。有限回の観測数は確率どおりに割り切れないことがある。

雑音のない古典シミュレーターと小さな固定回路です。実際の量子装置、誤りの補正、任意の回路の実装は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
