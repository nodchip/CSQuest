# 読む手掛かりと、慣れた表し方を選ぶ

CS2023 の FPL-SEP を扱う。構文の入れ子、地域で異なる表示、進む速さや見直しの違いを扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 構文 | 字下げや記号で表したまとまりを明示する | 固定例。支援技術に渡す構造を選択 |
| 文化 | 日と小数の並びを比べ、通貨を明示。USDとJPYの小数桁も確認 | Intlの実際の出力をNode.jsとブラウザーで比較 |
| 進み方 | 手順を分け、見直し、戻る、再開を選べるようにする | 具体的な状況と、確認の条件を選択 |

架空の利用状況と固定の日時・数を用いる。全ての利用者や地域での評価、入力の解釈、実際の支援技術の組合せ、自由な設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C Making Content Usable](https://www.w3.org/TR/coga-usable/)
- [ECMA-402 Intl](https://tc39.es/ecma402/)
- [Unicode CLDR](https://cldr.unicode.org/)
