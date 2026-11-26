# 問い合わせの札を組み立てる

谷の依頼 `valley-query-cards` は「薬草の台帳が答えを返すまでを調べる」の達成後に、依頼一覧の「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Core CS Core トピック 11・学習成果 5（印字116頁） | SELECT、FROM、JOIN、WHERE の札を順番に選び、村番号で結んだ表から村名と10束以上の数量を返す。結ぶ条件を外して全組を作った場合や、10束ちょうどを除いた場合も実行できる。宣言的な問い合わせで指定する内容と、結合、行選択、射影の論理的な順序を結果と一緒に説明する。 |
| DM-Querying CS Core トピック 1a・学習成果 1、KA Core トピック 2（印字118頁） | 薬草の配達で選択・射影・結合の文を組み、重複を除く射影を比較する。和・共通・差の各条件で、適した集合演算を選んで結果を確認する。必要な薬草をすべて受け取った村は、二重の NOT EXISTS で調べる。朝と夕の重複、数量 NULL、必需品リストが空の場合も扱う。 |

画面の試行は、４つの村と５件の配達を使って選んだ句の結果を計算する。SQL エンジンは開発時の照合に使い、ゲーム内の試行は固定の句を解釈する。SQL の自由記述、任意の表での式の構成、同値変形を証明する力は評価外。除算に対応する問い合わせでは村の表を候補集合に指定したため、必要な品が０種類のとき、配達がない村も返る。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字116・118頁、[PostgreSQL の SELECT](https://www.postgresql.org/docs/17/sql-select.html)、[集合演算](https://www.postgresql.org/docs/17/queries-union.html)、[部分問い合わせ](https://www.postgresql.org/docs/17/functions-subquery.html)。
- `node scripts/check-valley-query-cards.mjs` は選択肢から組み立てられる17通りの文を SQLite 3.53.4 で実行し、重複を保って行の順序を除き比較した。 `tests/valley-query-cards.test.js` は境界、結合、重複、集合演算、空の必需品と達成判定を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxの３通りを確認した。10束ちょうどを除く誤答からの修正、句を途中まで並べての再開、全６段階、キーボードによる試行と結果へのフォーカス、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-query-cards.playwright.js`
