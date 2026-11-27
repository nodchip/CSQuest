# 灯りの色だけをあとから取り替える

CS2023 の FPL-OOP を扱う。四つの灯りをサブクラス案と高階関数の合成案で実行し、共通の規則、独立した付け替えと接続順、変更する定義の数を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共通規則と独立部品 | ４組合せで両方式の点灯と記録を検証。３回目は必ず油切れ | 実際の JavaScript のクラスと関数を固定モデル内で実行 |
| 色の交換 | 青、赤、油切れに対し記録は青と赤の２件。油と記録を交換時に初期化しない | 実際の関数の合成と呼出し |
| 変更の費用 | 表示した継承案と合成案の赤の追加を比較。順序を誤ると色を記録できない | 固定の設計案に限定した判断 |

固定の２要素について、設計の振る舞いと変更箇所を比較する代替評価。任意の設計・自由な実装・設計理由の自由記述・保守費用の定量的予測は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Class Definitions](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-class-definitions)
- [ECMAScript Arrow Function Definitions](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-arrow-function-definitions)
