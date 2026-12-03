# 波止場の名前は、小さな印まで読もう

CS2023 の SEC-Coding を扱う。

## 検証の根拠

実行する模型は固定された名簿の完全一致と順序のみ。NodeのSQLiteでは正当なアポストロフィを含む名前をパラメータとして渡し、存在しない名前が0件、行数が2のままと照合する。危険な入力や実環境の操作は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 第17章 Security](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
