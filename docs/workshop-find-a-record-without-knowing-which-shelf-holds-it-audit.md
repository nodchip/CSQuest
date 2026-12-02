# 棚の場所を知らなくても荷札で探す

CS2023 の AL-Foundational を扱う。

## 検証の根拠

赤の値の書き替えと青の削除を適用し、それぞれの検索結果を照合する。存在する未記入の札と存在しない札を区別する。印を並べる棚と印から棚番号を求める棚に同じ記録を入れて照合する。固定のキー集合であり、汎用のハッシュ表実装、最悪計算量や任意のキー比較は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| JavaScript Mapの確認 | 直接 | Aの値3→4、B削除、Cにundefinedを登録してhasが真であることを実行した。A・Bの操作で無関係なキーが変わらないことを照合した。 |

固定の短い記録。キーの比較の全仕様、異なる言語、実際のHashMap実装と最悪費用、自由なコードの追加は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Map objects](https://tc39.es/ecma262/multipage/keyed-collections.html#sec-map-objects)
