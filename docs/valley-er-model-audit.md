# 登録所の関係を図にして台帳を作る

谷の依頼 `valley-er-model` は「薬草台帳の決まりと変更の記録を作る」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Modeling CS Core トピック 1、KA Core トピック 3（印字116頁）、KA Core 学習成果 3・4（印字117頁） | 登録所の要件から冒険者・村・紋章・依頼の実体、所属・貸出・参加の関係を選ぶ。受付時刻を参加の組の属性に置く。図の候補を選び、関係の両端で参加が必須か任意かと、最大の件数を確認する。 |
| DM-Modeling CS Core トピック 2（印字116頁）、CS Core 学習成果 1（印字117頁）、DM-Relational CS Core 学習成果 1（印字117頁） | 関係、スキーマ、属性、組、値域、キー・制約を区別する。関係の組には固有の順序がなく同じ組を重複させないことと、SQL の結果に重複を許す場合があることを説明する。 |
| DM-Modeling CS Core 学習成果 2（印字117頁）、DM-Relational CS Core トピック 2、KA Core トピック 3（印字117頁）、KA Core 学習成果 4（印字118頁） | １対多の所属は冒険者の表の必須外部キーで表す。任意の１対１の貸出は両端をそれぞれ一意にし、貸出が無ければ行を作らない。多対多は参加する組を複合主キーにし、受付時刻をその行に置く。重複、未記入と参照先のない行で制約を比較する。 |

DM-Modeling CS Core 学習成果 2 は[以前の依頼でも検証済み](endgame-modeling-audit.md)。この依頼は追加の教材として対応づけ、検証済み件数は１件のままとする。

固定した要件と選択肢で、図と表の間の対応を操作する代替評価。任意の環境の自由なモデリング、SQL の自由記述、三項関係、貸出の履歴、すべての村に所属者が必要な制約は評価外。ゲームは固定の登録操作を計算し、開発時に SQLite で独立に照合する。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字116〜118頁、[Database System Concepts 第７版の ER 設計資料](https://www.db-book.com/slides-dir/PDF-dir/ch6.pdf)、[RPI の ER 講義](https://cs.rpi.edu/~sibel/csci4380/fall2026/course_notes/er.html)、[SQLite の表定義](https://sqlite.org/lang_createtable.html)。
- `node scripts/check-valley-er-model.mjs` は９通りの表定義で45件の登録を行い、受理・拒否と残った行を SQLite 3.53.4 と照合した。 `tests/valley-er-model.test.js` は実体と関連の区別、参加件数、３種類の表への変換、達成を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。参加時刻の位置と図の誤答からの修正、３つの関係を示す図と見出し、途中再開、全６段階、キーボードでの試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-er-model.playwright.js`
