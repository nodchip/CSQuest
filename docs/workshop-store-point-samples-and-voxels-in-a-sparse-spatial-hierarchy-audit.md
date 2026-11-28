# 値のある箱だけを細かく記録した

CS2023 の GIT-Modeling を扱う。必要な体積の表現を選び、八分割と疎な階層で保存する情報を比較する。

## 検証の根拠

- ４×４×４の格子64値。２×２×２ブロックの八分割で２箱のみ活動し、各箱８値を全て持つ簡略手順は16値と追加の木情報。OpenVDB は別の多段階の疎な格子構造であり、教材の八分木と同じ構造とはしていない。

小さな固定格子。実 OpenVDB の実行、空間・時間の実測、任意の点群や補間は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenVDB の構造の解説](https://www.openvdb.org/documentation/doxygen/overview.html)
