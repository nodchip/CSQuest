# 港の「船の到着と出発を掲示する」の検証

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の SDF-Fundamentals トピック7・学習成果5（印字231頁）、FPL-Event-Driven トピック5a・学習成果1（印字134頁）、SE-Construction トピック7（印字245頁）に対応する。

| 対象 | 対応する操作 |
| --- | --- |
| SDF-Fundamentals トピック7 | 数値を整える道具は値が必要なときに直接呼ぶ。掲示の仕組みには処理を登録し、到着や出発の通知時に呼んでもらう。 |
| SDF-Fundamentals 学習成果5 | 仕様に沿い、地域・小数部の桁数・入力を選んで `Intl.NumberFormat` を呼ぶ。３つの入力で確かめ、違う地域・桁数・引数では何が起きるかを確認する。 |
| FPL-Event-Driven トピック5a・学習成果1 | 到着と出発の通知にそれぞれ掲示を更新する処理を登録する。登録なしや誤った登録で何が起きるか調べ、２通りのイベント順で修正を確認する。 |
| SE-Construction トピック7 | 提供済みの数値整形と通知の仕組みを利用する。外部から提供された受付を新版に替える例では、公開されるイベント名を説明書で確認し、登録と試験を合わせる方法を選ぶ。 |

数値整形は [ECMA-402 の NumberFormat](https://tc39.es/ecma402/#numberformat-objects)、通知の振り分けは [DOM Standard の EventTarget](https://dom.spec.whatwg.org/#interface-eventtarget) の実 API を使う。表示文字列は元の数値と区別する。イベントは操作で送るため、ここで確認する順序は試験で送る順序である。一般のイベントループや非同期通信、外部パッケージの導入・管理、自由なコード記述は直接評価しない。

`tests/harbor-board-trial.test.js` は札の全80通り、地域違い・丸め・引数不足、通知の順序・誤登録、性質の理解と途中記録を確認する。`scripts/harbor-board-tools.playwright.js` は港の依頼一覧から到達し、キーボードでの試行、フォーカス、試行が必須であること、途中保存・再開、結末絵と達成を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。
