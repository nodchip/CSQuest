# 題名の表記を整えて本を探す

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=232) 印字232頁の SDF-Data-Structures トピック4と学習成果4に対応する。森の文庫の依頼一覧から入る。

| 場面 | 操作と判断 |
| --- | --- |
| 分割と空欄 | 「港｜｜森」を分け、中央の空欄を残す。 |
| 目録の整形 | 区切りで分割し、各項目の余白を除き、結合する。分割より先に項目用の操作を置くと、その時点で処理を止める。 |
| 置換の範囲 | 文字列を指定した `replace` と `replaceAll` に相当する、最初の一致と全件の置換を比べる。 |
| 見た目と符号位置 | 「が」の合成済み１符号位置と、かなと濁点に分かれた２符号位置を比べる。 |
| 題名照合 | 元の表し方、NFC、小文字化と NFC、結合マークの除去を試す。課題の条件では、NFC だけが「café」のみと一致する。 |
| 検索条件と元の題名 | 部分一致と全体一致を区別し、表示用の原文と比較用の値を分ける。 |

文字列処理は [ECMAScript](https://tc39.es/ecma262/multipage/text-processing.html)、正規化と見た目のまとまりは [UAX #15](https://www.unicode.org/reports/tr15/) と [UAX #29](https://www.unicode.org/reports/tr29/) に照合した。整形は選んだ順に実際の文字列・配列の操作を実行する。題名照合は旧教材の `unicodeSearchRun` を利用する。自由なコードの作成、一般の目録形式、あらゆる言語での照合は直接評価しない。

`tests/archive-text-trial.test.js` は正しい整形、順番と型の誤り、空欄、置換の範囲、比較方法４種類、途中の選択の保存を確認する。`scripts/archive-title-work.playwright.js` をローカル Edge の幅213・390・1200 pxで実行し、試行と誤答、フォーカス、途中保存・再開、結末絵と達成表示を確認した。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は文庫の既存絵を人物と画風の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 quest-ending watercolor anime storybook illustration for the CSQuest fantasy game. Use the reference only for the librarian Aoi (brown hair in a loose bun, ochre hooded cloak and dark teal sleeves) and textured storybook palette. Completely different view inside the forest library bindery at morning: Aoi sets a finely bound small book alongside two physically distinct books on the reading counter and matches a loose paper catalog slip to the correct one, while a visitor waits cheerfully across the counter. Colored illustrative icons only on plain slips, an open blank ledger, sorting drawers, ivy, and a lifted quill, cozy shafts of daylight. No legible lettering or numbers, UI, watermark, brand or frame.

</details>
