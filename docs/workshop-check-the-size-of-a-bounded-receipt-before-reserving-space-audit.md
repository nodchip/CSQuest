# 帳面の枠に収まる伝票だけ受け取ろう

CS2023 の SEC-Coding を扱う。

## 検証の根拠

実行するのは安全な整数の上限確認と、固定容量での長さと位置の比較だけ。領域外への書き込みや実機での調査は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 第17章 Security](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
