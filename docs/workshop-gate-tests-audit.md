# 工房の「門の試験を組み立てる」の検証

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の SDF-Practices 学習成果1（印字232頁）、SE-Construction の単体試験（印字245頁のトピック1a）と学習成果1（印字246頁）に対応する。設計法は [ISTQB Foundation Level Syllabus 4.2.1、4.2.2、4.2.4](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) を参照した。

- 印の数を判定する部品では、入力を下限未満、閉じる範囲、開く範囲、上限超過の４区分に分ける。代表値の選択に続いて、３つの境界の両側に対する入力と期待値を組み、３試作品を比較する。「印３で閉じる」と誤って期待すると、欠陥のある試作品と結果だけは一致するため、先に仕様との不一致を示す。
- 鍵を動かす部品では、毎回施錠かつ通過数０から始め、操作列と最後の状態・通過数を組む。状態と操作の４組を通っても、閉じた門を続けて押すとだけ現れる不具合を見逃す組を試せる。操作列を修正すると、同じ４組の網羅でも異なる検出結果になる。
- 部品ごとに試験の入力・初期状態・期待結果を組んで自動比較する操作を、単体テストの設計・実行の代替評価とする。テストコードの自由記述、任意のモジュールの仕様から試験の観点を列挙すること、試験フレームワークの利用は直接評価しない。試作品と欠陥は固定で、実際の門や制御装置は扱わない。

`tests/workshop-gate-tests.test.js` は２種類の試験札の全288通りを調べ、選んだ期待の誤り、網羅と欠陥検出の違い、誤答と正答、途中記録を検証する。既存の部品モデルは `tests/boundary-test-workshop.test.js` と `tests/transition-test-workshop.test.js` が検査する。

`scripts/workshop-gate-tests.playwright.js` はローカル Edge で、工房への到達、キーボード試行、結果へのフォーカス、途中の保存・再開、試行の必須判定、不具合の見逃しと修正、結末と達成を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。
