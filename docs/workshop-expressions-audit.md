# 灯りの在庫を式で確かめる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=230) 印字230〜231頁の SDF-Fundamentals、CS Core トピック1と学習成果14に対応する。工房の初期の依頼一覧から入り、文字や式を書き込まずに選択肢で答える。

| 場面 | 操作と正答 |
| --- | --- |
| 油の在庫 | `oil + 3` の識別子、演算子、２つのオペランドを選ぶ。定数として書いた数と識別子を区別する。 |
| 帳面の３項目 | 本数は数値、棚の名前は文字列、点検済みかどうかは真偽値と見分ける。 |
| 在庫の計算と箱の準備 | `oil * 2 + 3` は13、`(oil + 3) * 2` は16を選ぶ。評価だけでは `oil` に記録した5は変わらない。 |
| 棚の番号 | `5 + 3` の数値8と `"5" + 3` の文字列「53」を区別する。 |
| 点検と記号 | `!ready` で演算する対象は `ready` の１つ。２項の引き算と１項の符号反転を見分ける。 |
| 配布の判断 | `oil >= 3` と `ready` の条件を合わせる。油が３本でも点検前なら結果は偽。 |
| 入荷後 | `oil = oil + 3` で5から8へ更新し、続く `oil + 1` では変数を更新せず9を得る。 |

式の意味は [ECMAScript のデータ型](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-ecmascript-language-types) と[式の評価規則](https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html)に照合した。演習は数値・文字列・真偽値と固定した式を扱う。他の型、桁あふれ、任意の構文の読解、他言語の型変換や式の自由記述は直接評価しない。

`tests/new-entrances.test.js` は全９場面の正答・誤答と途中保存を、`tests/workshop-journey.test.js` と `tests/workshop-quest-groups.test.js` は初期の開放と進行への反映を検証する。ローカル Edge で `scripts/workshop-expressions.playwright.js` を幅213・390・1200 pxで実行し、初回の導入からの到達、誤答、キーボード操作、フォーカス、保存・再開、結末絵と達成表示を確認する。`scripts/story-climax-journey.playwright.js` は新規開始からこの依頼を経て物語の結末を確認する。

結末絵は既存のリラとノノの絵を画風と人物の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 quest-ending watercolor anime storybook illustration for CSQuest. Reference the existing artwork only for Lira (short curly brown hair, white flowers, moss-green clothing and cream apron), Nono (tiny golden spirit with leaf tuft), and the hand-painted fantasy look. New composition in a workshop doorway at twilight, seen from just outside. Lira puts the last of several newly filled brass oil lamps on a wooden rack beside two small crates. Nono hovers above the rack, pleased as warm light falls over several blank wooden inventory tiles, an open ledger viewed obliquely and tightly stoppered oil flasks. Let the doorway open onto a dark blue woodland. Convey the genuine end of a careful inventory and a newly illuminated entrance. No readable text, numerals, signs, borders, interface, brand or watermark.

</details>
