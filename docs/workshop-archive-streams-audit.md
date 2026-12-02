# 倉庫の巻物に一行を書き足そう

CS2023 の FPL-Scripting を扱う。

## 検証の根拠

既存のファイル操作の模型を使い、空の巻物と存在しない巻物、追記と置き換え、保護された既存の巻物と新規作成を比較する。失敗の理由と通常の記録は別に表示する。既存の一時ファイルによる Bash 実行例に対応し、デバイス、同時書き込み、自由記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Redirections](https://www.gnu.org/software/bash/manual/html_node/Redirections.html)
