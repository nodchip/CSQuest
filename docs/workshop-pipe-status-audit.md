# 荷札を数える作業台をつなごう

CS2023 の FPL-Scripting を扱う。

## 検証の根拠

選んだ順に入力と出力をつなげ、各段階を通った札を表示する。診断の合流と途中の失敗を既存の模型で実行する。同じ指示書は二つの独立した作業として識別する。既存の Bash の実行例と対応し、実際の OS のスケジューリング、シグナル、自由記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Pipelines](https://www.gnu.org/software/bash/manual/html_node/Pipelines.html)
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html)
