# 同じ道を、一覧と表から探せました

CS2023 の AL-Foundational を扱う。片道の辺の重みと辺が無い状態を二つの表現で区別し、記憶量と操作を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ4地点の二表現 | 直接 | Pythonで辺3本を16欄の行列に写し、A→Bが0、B→Aが無し、Dの行が空であることを確認。 |

固定の小さい有向グラフ。別のデータ構造、無向グラフの一般の処理、疎密ごとの実性能、任意のコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Graphs](https://opendatastructures.org/ods-java/12_Graphs.html)
