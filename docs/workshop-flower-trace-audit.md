# 花札を数える手順をたどる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=231) 印字231頁の SDF-Fundamentals、CS Core トピック2・3と学習成果11・13に対応する。工房の初期の依頼一覧から入る。命令札の規則は後半の[花びらの仕分け機](endgame-workshop-audit.md)と共通。

| 場面 | 操作と正答 |
| --- | --- |
| 最初の入力と箱 | 札の並びが入力、知らせた数が出力、１番が箱の初期化と区別する。 |
| 最初の繰り返し | ２、３、４、５番を並べ、残りの札の確認から始まり、１枚を調べる流れを追う。 |
| 赤い札 | 青・赤・青の赤を調べた直後は箱に１、残りは青、次は５番と予測する。 |
| 空の入力 | １、２、６番を選び、判定から繰り返しの中を通らずに出力へ進む。 |
| １つ目の意図 | 入力の全体を見て青い札の枚数を知らせる手順だと判断する。 |
| ２つ目の早期終了 | 青・赤・青では５番で１を出力し、その時点で赤・青が残っていると予測する。 |
| ２つ目の空入力 | ５番の早期終了を通らず、７番で０を出力すると判断する。 |
| ２つ目の意図 | 入力があれば先頭だけ、空なら０と説明する選択肢を選ぶ。 |

代入、条件、反復の規則は [ECMAScript の制御構文](https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-iteration-statements) も参照した。花札模型の「知らせる」は、出力と実行の終了を一つの命令にまとめている。任意のプログラムの読解や自由な説明、実際の端末やファイルでの入出力は直接評価しない。

`tests/endgame-workshop.test.js` は出力、命令順、途中の状態、正答・誤答と保存形式を検証する。ローカル Edge で `scripts/workshop-flower-trace.playwright.js` を幅213・390・1200 pxで実行し、導入からの到達、番号付きの命令札、順序の誤答、キーボード操作、選択順の保存・再開、結末絵と達成表示を確認した。後半の仕分け機も `scripts/endgame-workshop.playwright.js` で現行の依頼一覧から再確認した。

結末絵は既存のリラとノノの絵を、人物と画風の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending illustration for CSQuest, in richly textured watercolor anime storybook style. Existing picture is a character/style reference only: Lira with short curly brown hair, white daisies, green tunic and cream apron, and little golden leaf spirit Nono. A completely new view from above a sunlit herb-drying table by a round window in the daytime workshop. Lira lifts a small shallow basket of counted blue flower petals to hand to Nono. A second shallow basket still has a visibly mixed group of red and blue petals, beside simple mechanical wooden chutes and an abacus-like counter. Warm sunlight with cool blue accents, expressive hands and natural detail, cheerful resolution after a successful sort, no text or numerals, no symbols masquerading as writing, no interface, watermark or frame.

</details>
