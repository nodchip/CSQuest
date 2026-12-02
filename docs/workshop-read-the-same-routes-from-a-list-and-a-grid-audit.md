# 谷の片道を一覧と表に写す

CS2023 の AL-Foundational を扱う。

## 検証の根拠

片道の0刻と逆向きの道なしを区別する。辺を一つ足し、同じ地図から出発地の一覧と行列の一行を作る。辺3本と12本の地図で、一覧の辺数、表の16欄、同じ辺を見つけるまでに調べた数を比較する。固定の4地点であり、実際の記憶使用量や性能一般は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ4地点の二表現 | 直接 | Pythonで辺3本を16欄の行列に写し、A→Bが0、B→Aが無し、Dの行が空であることを確認。 |

固定の小さい有向グラフ。別のデータ構造、無向グラフの一般の処理、疎密ごとの実性能、任意のコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Graphs](https://opendatastructures.org/ods-java/12_Graphs.html)
