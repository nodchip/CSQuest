# 枝をたどり、いちばん上の札を取り替える

CS2023 の AL-Foundational を扱う。

## 検証の根拠

大小順の枝を辿って35を探す。30を外して右部分木の50または35を実際に移し、残りの札の中順を検査する。区切り20・40から三本の枝で33を探す。固定キーの模型で、汎用の挿入、削除や永続化は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 候補に対する計算 | 直接 | Pythonで30を削除し、後継35を根へ移動。中順は10、35、40、50。区切り20と40のうち33の挿入位置は真ん中。 |

固定の相異なるキーでの模型。重複値、一般の木の完全な操作、平衡化、永続記録、自由なコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Binary Trees](https://opendatastructures.org/ods-java/6_Binary_Trees.html)
- [Open Data Structures B-Trees](https://opendatastructures.org/ods-java/14_External_Memory_Searchin.html)
