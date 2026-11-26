# 工房の「薬草の受け渡しの約束を書く」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字231〜233頁に照らした。呼び出し側から見える約束と実装の違い、入力範囲と境界の扱いは [Oracle のドキュメントコメント指針](https://www.oracle.com/java/technologies/javase/writing-doc-comments.html#apispecifications) を参照した。

| 対象 | 教材と判定 |
| --- | --- |
| SDF-Fundamentals トピック11 | プログラム全体の目的、モジュールの約束、処理の順序を守る理由を、それぞれ誰が読むかに応じて選ぶ。 |
| SDF-Fundamentals 学習成果12 | 説明文を選んで組み立て、誤った約束が道具の結果と食い違う例を調べ、直して確かめる。内部コメントには、在庫確認を先にする理由を選ぶ。 |
| SDF-Practices トピック4 | 自然言語の仕様で、許される入力、返す結果、在庫不足の応答、在庫の更新を示す。内部の在庫の調べ方が変わっても、外から見える約束は維持できると学ぶ。 |
| SDF-Practices 学習成果5 | モジュールの説明コメントを構成する４文を選ぶ。０、在庫と同数、在庫不足、上限を超える数、小数について、説明による予測と道具の結果を比較し、どちらの結果も一致させる。 |

「書く」は文の選択と組み立てで代替する。文章の自由記述、実際のソースコード内でのコメント記述、任意のモジュールで必要な仕様を自力で見つける能力は直接評価しない。

`tests/workshop-contract-trial.test.js` は選べる組み合わせ全256通りの合否と、期待する状態・誤った説明の差、場面別の正答を検証する。`scripts/workshop-order-contract.playwright.js` は工房の初期依頼から到達し、誤った説明の結果、試行が必須であること、キーボード操作とフォーカス、選択途中の保存と再開、専用の結末絵、達成表示を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。
