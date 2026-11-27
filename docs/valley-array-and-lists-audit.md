# 観測の地図と色のリストを保存する

CS2023 の DM-Unstructured を扱う。配列の座標による矩形切出し、区画の選択、可変長リストの境界・有効性、辞書符号化と容量比較を扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 配列型 | 3×3観測の1セル、2×2の欠測ありと0ありを切出し。区画で必要な場所を絞る | PostgreSQL Arrays、TileDB のタイル |
| 境界と有効性 | 値を一列にして境界で切る。空リストと NULL の長さは同じで、有効性は異なる | Apache Arrow リスト形式、既存 nestedDecode |
| 辞書 | 辞書の順に合わせ番号を変換。値10バイト対番号・辞書9バイトの仮定を比較 | Apache Arrow 辞書符号化、既存 decodeDictionary |

固定配列とリストの復元、簡単な容量見積りを選択で評価する。Arrow の正確なバイト表現、DB の区画実装や圧縮率の測定、多次元演算の自由な構築は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL Arrays](https://www.postgresql.org/docs/current/arrays.html)
- [TileDB Tiling and Data Layout](https://documentation.cloud.tiledb.com/academy/structure/arrays/tutorials/performance/tiling-and-data-layout/)
- [Apache Arrow Columnar Format](https://arrow.apache.org/docs/format/Columnar.html)
