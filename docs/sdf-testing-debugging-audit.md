# 開発の基礎としてのテストとデバッグ

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字231〜232頁の SDF-Fundamentals トピック10と SDF-Practices トピック1を、既存の依頼と照合した。

| 対象 | 確認した操作と解説 |
| --- | --- |
| SDF-Fundamentals トピック10 | 工房では赤だけを数える約束と実際の状態を比べ、不一致の直前で止めて一手進め、原因の条件を選び直す。修正後に通常・青のみ・空の試験を行い、別の装置で未試験の並びに不一致が残ることを調べる。谷では読取りに失敗すると正常な結果を出せず、失敗時の処理に入ることを試す。 |
| SDF-Practices トピック1 | 仕立て屋では受付が切り替わる境界の内外から入力を選び、仕様から得られる結果と道具の応答を比較する。変更前後も試し、仕様の変更と、引き続き満たすべき仕様が破られた場合を見分ける。工房では正常・異なる値・空を選んで試し、通過した例だけから出せる結論を選ぶ。 |

教材は構文エラーの修正、実 IDE の操作、一般の不具合の原因調査、任意のテストコード作成を直接評価しない。プレイヤーは用意された入力・停止位置・修正規則を選んで試す。テストの設計と作成を求める SDF-Practices の学習成果1は検証済みに含めていない。

`tests/endgame-debug.test.js`、`tests/endgame-validation.test.js`、`tests/valley-recovery-trial.test.js` で、不一致、途中停止、誤答と正答、修正後の動作を検査した。ローカル Edge の幅213・390・1200 pxで、`scripts/endgame-debug.playwright.js`、`scripts/endgame-validation.playwright.js`、`scripts/valley-recover-reading.playwright.js` を実行し、現行の依頼一覧からの到達、誤答、途中保存と再開、達成を確認した。工房と谷の依頼は `scripts/story-climax-journey.playwright.js` でも新規開始した記録からたどった。
