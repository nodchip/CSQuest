# 配達便ごとに灯りの札を渡そう

CS2023 の FPL-Scripting を扱う。

## 検証の根拠

工房と各便が持つ札を別々の Map とし、引き継ぎ、一便だけの上書き、その便の札だけを変更する操作を行う。札の有無と空の値を比較する。固定の Bash 実行例に対応し、任意のシェル操作や外部環境の構成は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Environment](https://www.gnu.org/software/bash/manual/html_node/Environment.html)
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html)
