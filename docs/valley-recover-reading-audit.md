# 谷の「読めない帳面から記録を守る」の検証

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の印字 p.231 にある SDF-Fundamentals の CS Core トピック9と学習成果10に対応する。JavaScript の実行順序は [ECMAScript の try 文の仕様](https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-try-statement) に従う。

| 対象 | 体験と判定 |
| --- | --- |
| トピック9 | 読めないときに０を返すと正常値と区別できない。借りる段階での失敗、一時的な中断、破損、未確認の値、扱えない例外への対応を個別に選ぶ。try、catch、finally の順序を並べて確かめる。 |
| 学習成果10 | 失敗を報告するルールと両方の場合に鍵を返すルールを組み、成功と失敗で実行する。片方しか通らない場合も結果を表示する。両方の条件を満たす実行を確認してから次へ進める。 |

ルール選択は、エラーへの対処を含む処理を組み、結果を見て修正する行為の代替評価とする。実ファイルを使った実装、自由なプログラムの記述、入出力ライブラリの扱い、複数の資源を同時に確保して返す処理は直接評価しない。

`tests/valley-recovery-trial.test.js` は正常時だけの後片付け、失敗を報告しない設定、競合するルール、正答・誤答、保存する選択の妥当性を検証する。`scripts/valley-recover-reading.playwright.js` は谷の依頼一覧から、試験が必須であること、誤ったルールの試行結果、キーボード操作、選択途中の保存・再開、専用の結末絵、達成状態を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。
