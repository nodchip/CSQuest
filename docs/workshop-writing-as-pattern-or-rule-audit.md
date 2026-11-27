# 札の文字を取り出す・処理として動かす

CS2023 の FPL-Constructs を扱う。同じ文字を、表示、置換、計算で使い分けよう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 正規表現 | 適合する2例を置換し、不適合例はそのまま | ゲームとNode.js |
| 動的な評価 | stock + 2の評価は在庫4で6、9で11 | 実際のNode.jsの固定例。ゲーム内では同じ計算を再現 |

決めた形式の札と式のみ。任意のパターンの作成、式以外のコードの実行、実行範囲の設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript eval](https://tc39.es/ecma262/multipage/global-object.html#sec-eval-x)
- [ECMAScript RegExp replace](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype-@@replace)
