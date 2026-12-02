# 点灯札をより分けて配達の準備をしよう

CS2023 の FPL-Scripting を扱う。

## 検証の根拠

書式項目を組み替え、既存の厳密な正規表現と一部しか調べない条件とでどの札が通るか実行する。番号と色を取り出して、並べ順と重複の扱いを比較する。札を取り消すと色別の集計も変化する。固定の ASCII 入力に限定し、任意の正規表現、複雑な記録の構文、Bash の自由記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Arrays](https://www.gnu.org/software/bash/manual/html_node/Arrays.html)
- [GNU Bash Conditional Constructs](https://www.gnu.org/software/bash/manual/html_node/Conditional-Constructs.html)
