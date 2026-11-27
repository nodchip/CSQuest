# 集荷所に近い棚を地図で見つける

CS2023 の DM-Modeling を扱う。局所の平面座標に四点と長方形を置き、地図の表現、座標系、距離、境界、候補抽出を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 座標と形 | 形の種類と緯度経度・局所平面の単位を区別し、座標基準をそろえる | PostGIS ST_DWithin と ST_Transform |
| 候補と距離 | 四角の候補A・B・Dから、平面の正確な500m以内のA・Dを選ぶ | ST_DWithin の範囲候補と固定ユークリッド距離 |
| 面と境 | 点と長方形で内部・境界・外部を選び、境を含む条件と比較 | PostGIS ST_Contains と ST_Covers |

固定座標の操作による代替評価。実データの投影と精度、球面計算、複雑・不正な形、空間索引の実装・実測、SQL の自由記述を扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostGIS 距離の範囲](https://postgis.net/docs/ST_DWithin.html)
- [PostGIS 座標変換](https://postgis.net/docs/ST_Transform.html)
- [PostGIS 境を含む条件](https://postgis.net/docs/ST_Covers.html)
- [PostGIS 内部の条件](https://postgis.net/docs/ST_Contains.html)
