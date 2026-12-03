# 数を知らせずに合わせ、二枚の札から元の数を戻そう

CS2023 の SEC-Crypto を扱う。

## 検証の根拠

架空の品の選択、合計から既知の数を引く場合、法11の一次式の候補を独立に検査する。一枚では位置0の11候補、異なる二枚で切片4と傾き3を列挙で確かめる。実際の秘匿転送や秘密分散の実装の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 第17章 Security](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
- [先行依頼の検証記録](workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret-audit.md)
