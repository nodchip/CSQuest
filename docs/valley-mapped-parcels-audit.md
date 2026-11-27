# 地図の範囲を番号で探す

CS2023 の DM-Unstructured を扱う。Z 順のビットの並び、複数範囲での候補数、元の座標・入れ子の目印での再検査、読み始めの費用を扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 位置の鍵 | x・yの上位から交互に読む。この例は (1,1) を3に対応づける | 既存 mortonKey、GeoMesa の Z2 |
| 矩形の候補 | 中央は一つの区間で10札（うち6札は範囲外）または四区間で4札 | 既存 mortonSearch、GeoMesa の空間索引 |
| 位置、目印、費用 | どちらも結晶は3と6。区間を開く費用を変えると有利な方式が変わる | 固定の文書モデルと費用の仮定 |

4×4の整数座標、固定の検索・費用を用いる。空間充填曲線全般、連続座標の量子化、深い木での範囲生成、実データと索引性能は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GeoMesa Index Overview](https://www.geomesa.org/documentation/5.0/user/datastores/index_overview.html)
