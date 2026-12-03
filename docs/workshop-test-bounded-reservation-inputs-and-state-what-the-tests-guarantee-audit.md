# 一人と八人の境目を、窓口で試そう

CS2023 の SEC-Coding を扱う。

## 検証の根拠

整数−1から10まで12例と、数以外の型や非有限値7例を検査し、受理8、拒否11を算出する。拒否時の非更新を模型で確認する。全入力への保証や実環境の侵入試験は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 第17章 Security](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
