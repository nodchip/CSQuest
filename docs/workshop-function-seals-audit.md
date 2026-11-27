# 二つの魔法を封印にまとめる

精霊の工房の依頼 `workshop-function-seals` は「花の札を作り直し、前の版を残す」の達成後に受けられる。

| CS2023 原典（印字132頁） | 体験と判定 |
| --- | --- |
| FPL-Functional CS Core トピック4 | 一つ足す魔法を先に、二倍にする魔法を後に渡す。返された魔法を保管し、１と３に使って４と８を得る。逆順では３と７になる。 |
| FPL-Functional CS Core 学習成果2 | 代替評価。二つの関数を受け取る順番を選び、返された関数を複数の入力で試す。関数を組み立てる操作と、その関数を実行する操作を区別する。 |
| FPL-Functional KA Core トピック6.b | 同じ配列処理に合成した魔法や二乗の魔法を渡して結果を比べる。番号を押すたびに保存したコールバックを実際に呼び出し、個別に保持した札と共有した最後の札の挙動を比べる。 |
| FPL-Functional KA Core 学習成果7 | 代替評価。各ボタンが自分の札を覚えるクロージャを選ぶ。集計用の公開操作を選び、呼び出し側に変更操作を公開すると水の集計が８から９に変わることを確かめる。 |

合成、配列の `map`、ボタンのコールバック、関数が参照する内部の設定はゲーム内で動作する。固定の部品から挙動を組み立てるため、任意の関数定義、言語をまたぐモジュールの実装、セキュリティ境界の評価は扱わない。Racket の公開宣言は考え方の比較に使う。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[ECMAScript の Array.prototype.map](https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array.prototype.map)、[Racket Guide のモジュール公開](https://docs.racket-lang.org/guide/module-provide.html)。
- `tests/workshop-function-seals.test.js` は各選択の出力、コールバックの呼び出し、公開操作、進行と開放を確認する。
- `scripts/workshop-function-seals.playwright.js` はローカルの Edge で幅213・390・1200pxを使い、試行結果、実際のボタンの反応、誤答からの復帰、キーボード、途中保存と再開、結末を確認する。
