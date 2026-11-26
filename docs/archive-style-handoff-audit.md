# 文庫の「石の重さを量る指示書を整える」の検証

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字232〜233頁の SDF-Practices と、印字245〜246頁の SE-Construction を参照した。小文字とアンダースコア、４空白、コメントについては [PEP 8](https://peps.python.org/pep-0008/) を参照した。行がどのまとまりに入るかは [Python の処理規則](https://docs.python.org/3/reference/lexical_analysis.html#indentation) に基づく。４空白はスタイル指針であり、処理のまとまりを決める構文の要件とは区別する。

| 対象 | 対応する操作 |
| --- | --- |
| SDF-Practices トピック3・学習成果4 | 文庫で名前・コメント・字下げを組み替える。３入力で試し、意味の伝わり方と返す値を区別する。 |
| SE-Construction トピック3a・3b・3c | 指針に沿う名前と字下げを選ぶ。名前で石の個数と重量、重量の単位を区別する。仕様と動きのずれを見つけ、明らかな処理の言い換えより初期化の理由を説明するコメントを選ぶ。 |
| SE-Construction トピック2a | 工房で入力条件、成功時の結果、失敗時の応答、在庫の更新を契約として組み立てる。[工房の検証](workshop-order-contract-audit.md) |
| SE-Construction トピック2b-i・2b-ii | 文庫で、初期化から入力の処理、結果を返すまでを並べる。空の入力でどう動くか確かめ、分かりにくい名前を説明で補う例を、名前の変更と理由を伝えるコメントに置き換える。 |
| SE-Construction 学習成果2 | 工房で外部向けの仕様を、文庫で非自明な処理の理由をそれぞれ文の札で組み立てる。動作との照合結果を見て修正する。 |

名前やコメントを変更しても処理範囲が同じなら値は変わらない。返す行を繰り返しの中に入れると、２個の石では先頭の重さしか返らず、空なら数値を返さない。Python で同じ形の関数なら、空入力の結果は `None` になる。プログラムやコメントの自由記述、実案件での規約の選択や複数モジュールへの適用は直接評価しない。

`tests/archive-style-trial.test.js` と `tests/style-scroll.test.js` は、名前・コメント・字下げの組み合わせ、３入力の結果、場面の正誤と途中記録を検査する。`scripts/archive-style-handoff.playwright.js` では文庫の依頼一覧から、キーボード操作、誤った説明と動作、途中の保存・再開、結末の絵を検証する。契約を組む工房の操作は `scripts/workshop-order-contract.playwright.js`、新規開始からの両依頼は `scripts/story-climax-journey.playwright.js` でも確認する。
