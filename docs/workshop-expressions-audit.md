# 灯りに使う油の本数を確かめる

工房の早い段階で、数、文字、真偽が書かれた札を実際に選び、読み取った値で数え、先にまとめる計算と後に足す計算の違いを操作する。点検の両条件を独立に替えて返事を見る。読み取るだけの計算と、数を帳面に残す操作を分ける。新しい試行は既存の場面数と完了情報を保つ。JavaScript の規則と記号は達成後の解説に収める。

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=230) 印字230〜231頁の SDF-Fundamentals、CS Core トピック1と学習成果14に対応する。工房の初期の依頼一覧から入り、棚の札、箱の並べ方、油を渡す条件を選んで試す。

| 場面 | 操作と観察 |
| --- | --- |
| 油の在庫 | 棚の札にある数と、加える本数を独立に替える。足し算した後も棚の札は変わらない。 |
| 帳面の３項目 | 本数、棚の名前、点検の有無の札を開き、数値、文字列、真偽値を見比べる。 |
| 在庫の計算と箱の準備 | ３本を箱の外に置くと13本、箱ごとに３本を足すと16本になる。最初が２本入りの箱でも試す。 |
| 棚の番号 | 数値の５に３を加えると8本、文字列「5」に３を加えると棚の印「53」になる。 |
| 点検と記号 | 点検の札を開き、返事を反対にする。２本を渡して残る分と、５本を出すことを表す数を比べる。 |
| 配布の判断 | `oil >= 3` と `ready` の条件を合わせる。油が３本でも点検前なら結果は偽。 |
| 入荷後 | ３本足した結果を読むだけなら、翌日の見込みは6本。５から８に書き換えてから読むと9本になる。 |

式の意味は [ECMAScript のデータ型](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-ecmascript-language-types) と[式の評価規則](https://tc39.es/ecma262/multipage/ecmascript-language-expressions.html)に照合した。演習は数値・文字列・真偽値と固定した式を扱う。他の型、桁あふれ、任意の構文の読解、他言語の型変換や式の自由記述は直接評価しない。

`tests/workshop-expressions.test.js` では９場面の操作結果と進行を、`tests/workshop-journey.test.js` と `tests/workshop-quest-groups.test.js` では初期の開放を確認する。ローカル Edge で `scripts/workshop-expressions.playwright.js` を幅213・390・1200・1280pxで実行し、初回の導入、キーボード操作、保存・再開、結末絵と達成の表示を検査する。`scripts/story-climax-journey.playwright.js` でも物語の進行に沿ってこの依頼を試す。

結末絵は既存のリラとノノの絵を画風と人物の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 quest-ending watercolor anime storybook illustration for CSQuest. Reference the existing artwork only for Lira (short curly brown hair, white flowers, moss-green clothing and cream apron), Nono (tiny golden spirit with leaf tuft), and the hand-painted fantasy look. New composition in a workshop doorway at twilight, seen from just outside. Lira puts the last of several newly filled brass oil lamps on a wooden rack beside two small crates. Nono hovers above the rack, pleased as warm light falls over several blank wooden inventory tiles, an open ledger viewed obliquely and tightly stoppered oil flasks. Let the doorway open onto a dark blue woodland. Convey the genuine end of a careful inventory and a newly illuminated entrance. No readable text, numerals, signs, borders, interface, brand or watermark.

</details>
