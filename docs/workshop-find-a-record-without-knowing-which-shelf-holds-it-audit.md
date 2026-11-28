# 札の登録、削除、検索を正しく使えました

CS2023 の AL-Foundational を扱う。辞書の入り口から操作し、値の有無と内部の保管方法を分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| JavaScript Mapの確認 | 直接 | Aの値3→4、B削除、Cにundefinedを登録してhasが真であることを実行した。A・Bの操作で無関係なキーが変わらないことを照合した。 |

固定の短い記録。キーの比較の全仕様、異なる言語、実際のHashMap実装と最悪費用、自由なコードの追加は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Map objects](https://tc39.es/ecma262/multipage/keyed-collections.html#sec-map-objects)
