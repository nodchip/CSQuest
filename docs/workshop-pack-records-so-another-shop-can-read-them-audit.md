# 記録の欄をそろえて別の工房へ送る

CS2023 の AR-Representation を扱う。メモリでは欄の位置と配列の間隔で目的の値を見つける。交換形式では欄の境目、整数のバイト順、文字の符号化と長さを定める。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 構造体と配列 | 直接 | 既存recordLayoutとClang 23.1.5 x86_64-w64-windows-gnuのCのsizeof、offsetof、_Alignofを照合。順に12/8バイトの間隔、数の欄4/0バイト、基点100の二件目は116/108。 |
| 文字列と受け渡し | 代替 | Python structとUTFで11バイトの記録を作成・復元。A灯はUTF-8で4バイト、U+1F331はUTF-8 F0 9F 8C B1、UTF-16の単位D83C DF31。 |

実行した1種類のABIと小さな交換形式の例。全構造体の配置、バイナリ解析、文字境界・正規化、実プロトコルの設計や自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft x64 ABI Conventions](https://learn.microsoft.com/en-us/cpp/build/x64-software-conventions)
- [Unicode UTF FAQ](https://www.unicode.org/faq/utf_bom.html)
