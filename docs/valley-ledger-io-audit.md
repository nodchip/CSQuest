# 薬草の記録を保存し、窓口から確かめる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=231) 印字231頁の SDF-Fundamentals トピック5、学習成果4・6に対応する。谷の記録所の依頼一覧から入り、ファイルと別の記録所の値を扱う手順を選び、操作の結果を見て直す。

| 操作 | 何を判断するか |
| --- | --- |
| ファイルを更新して起動し直す | 保存済みの１を読み、２へ変更して書き込み、別の実行で２を読み戻す。未保存なら１へ戻る。 |
| ファイルがない、または解釈できない | 記録された０と読込の失敗を区別し、失敗時は最後に読めた控えを守る。 |
| API の取得、更新、再取得 | 赤を読んで２を確認し、３を設定して再取得する。青を更新した場合は赤が２のまま。 |
| 失敗と応答未着 | 404 と値を受け付けない 400 を区別する。単独の更新者が設定の応答を受け取れなければ、現在値を改めて取得する。 |
| 手元の控え | 別の記録所の値を更新しても、手元のファイルには別途書き込む。 |

`ledgerReplay` と `apiReplay` を使って、正しい操作のほか、未保存や対象を取り違えた場合も実行する。HTTP の取得・設定・エラーは [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3) に照合した。実際の OS のファイル、外部 API への通信、任意のコードの作成、複数の更新者による競合は直接評価しない。

`tests/valley-ledger-io.test.js` は書込みと再読込、誤った更新先、未確認の更新、正答と誤答、選択途中の履歴を検証する。`scripts/valley-ledger-io.playwright.js` は現行の依頼一覧から、誤った手順の結果、試行が必須であること、選択途中の保存・再開、結末絵と達成を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵はユノの既存絵を、人物と画風の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 quest-ending illustration for CSQuest. Use the provided image only for Yuno (short copper hair, brown blouse, teal apron, utility pockets) and textured watercolor anime fantasy storybook style. A new interior view across a dusk records room. Yuno opens a small cedar drawer to file a wax-sealed rolled record in a pigeonhole, while a warmly glowing blue signal crystal at the end of the desk reflects a distant keeper and a sealed letter on its surface. A closed backup scroll and an orderly small bundle of parcel tags on the desk, twilight valley beyond a side window. Convey that a saved record has been restored and an update has just been confirmed by another records office. Natural hand gestures, amber lamplight, muted blue shadows. No legible text or numbers, no interface, brands, watermark, or border.

</details>
