# 工房の「花を数える装置をビルドして直す」の検証

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の SDF-Practices トピック2・学習成果3（印字232頁）、SE-Construction トピック5（印字245頁）に対応する。SE-Tools トピック7（印字241頁）ではデバッグの範囲を扱う。停止中に値を見て一手進める操作は [Visual Studio のデバッガの説明](https://learn.microsoft.com/en-us/visualstudio/debugger/debugger-feature-tour#navigate-code-in-the-debugger-using-step-commands) を参照した。

- 編集・ビルド・実行・デバッガの役割を選ぶ。書き方の誤りでビルドが失敗し、実行できる版が作られないことを確かめる。診断の指す箇所を直すとビルドを通るが、赤・青・赤の正答２枚に対して３枚と出る。
- ブレークポイントを選んで実行し、１回進めて、青い札を処理するところで初めて値がずれることを突き止める。条件を直しても、再ビルドする前に実行すると古い版が使われる。修正後は通常の入力と空入力を再試験する。
- 原因、試験入力、得られた結果を記録する選択で、他の担当者が再現できる報告と確認範囲を判断する。

この模型は固定された指示書と試験入力を用い、編集、ビルド結果の確認、実行、途中停止とステップ実行で実 IDE の操作を代替する。任意のソースコード、実コンパイラや実 IDE の設定、検索・索引、コード支援、一般の不具合の発見は直接評価しない。IDE のその他の機能は SE-Tools トピック7に残る。

`tests/workshop-build-trial.test.js` は選択可能なすべての順序を正答判定と照合し、診断、古い版の使用、修正後の値、最初の不一致、保存記録を確認する。デバッガの模型は既存の `tests/endgame-debug.test.js` でも確認する。`scripts/workshop-build-counter.playwright.js` は工房の依頼一覧から、キーボード操作、フォーカス、試行の必須判定、途中保存・再開、修正前後の結果、結末と達成を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。
