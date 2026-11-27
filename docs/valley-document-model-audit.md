# 村の配達の控えをしまう場所を決める

谷の依頼 `valley-document-model` は「登録所の関係を図にして台帳を作る」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Core CS Core トピック 8・10、学習成果 9（印字116頁） | 同じ配達の情報を、列が固定の表、任意項目と入れ子がある JSON の文書、書式が決まらない報告文で比べる。控え番号を使う CRUD では０束で作り、読み、２束に更新して削除し、同じ番号で再度取得できないことを確認する。 |
| DM-Modeling KA Core トピック 4（印字116頁）、学習成果 5（印字117頁）、DM-Unstructured Non-core トピック 2 の概要（印字122頁） | 村の配達を１つの文書の配列にし、JSON Schema Draft 2020-12 の規則を組む。外側と各明細の必須項目、０以上の整数、任意項目の型、空の一覧を確認する。備考の欠損と null、追加項目、配列の２件目の不備を比べる。入れ子をたどり、村の薄荷の束数を集計する。 |
| DM-NoSQL KA Core トピック 1・2（印字120頁）、学習成果 1・2（印字121頁） | 目当ての村の明細を常に一緒に読む場合と、全村を横断して複数の表を照会する場合で方式を選ぶ。文書１つ、薬草別、村別の模型で読む明細数を比べる。キーでの取得では、重複するキーが置き換わり、控え番号なら別々の控えを読めることを確認する。 |

固定の要件と例を使う代替評価。XML や DTD、任意の JSON Schema の記述、実データベースの性能と運用、自由な設計・説明は評価外。文書型でも製品によっては集計や関係の参照ができる。模型の読取り件数は文書や明細の数で、実時間や索引の効果を表さない。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字116・117・120〜122頁、[JSON Schema Draft 2020-12 の検証語彙](https://json-schema.org/draft/2020-12/json-schema-validation)、[文書の埋め込みと参照](https://www.mongodb.com/docs/manual/data-modeling/best-practices/)、[SQLite の JSON 関数](https://sqlite.org/json1.html)。
- `node scripts/check-valley-document-model.mjs` は Python の `jsonschema==4.26.0` を使って規則64通りと記録14種類の896結果を照合し、SQLite 3.53.4 の `json_each` で入れ子を含む集計を確認した。Python パッケージはこの照合専用。 `tests/valley-document-model.test.js` は境界、誤答、キーの衝突、CRUD、達成を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。記録の分類、明細の件数、必須項目の誤答からの修正、途中再開、全６段階、キーボードでの試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-document-model.playwright.js`
