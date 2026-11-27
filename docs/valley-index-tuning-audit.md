# 荷物に合わせて索引を整える

谷の依頼 `valley-index-tuning` は「配達札を早く見つける順番を考える」を達成すると「荷物と届け先を確かめる」から受けられる。

| CS2023 原典（印字117〜119頁） | 体験と判定 |
| --- | --- |
| DM-Processing KA Core トピック 6d、学習成果 7 | 薬草を種類と値段で選び品名を返す。索引に品名を追加する方法を選ぶ。PostgreSQL の可視性マップから分かる場合と、元の台帳を読み直す必要がある場合を区別する。 |
| DM-Processing KA Core トピック 8a・8b、学習成果 8 | ２つの問い合わせと追加の回数が異なる３日間で、索引なし、種類と値段の複合索引、値段を先頭にした複合索引も維持する場合を比較する。読取りと書込みの合計が最小になる構成を毎回選ぶ。 |
| DM-Processing KA Core トピック 8c、DM-Relational KA Core トピック 6c、学習成果 9 | 注文一覧の読取りと村名の変更の回数を基に、村名の複製で結合を省く利点と更新費用を比較する。３箇所の村名を一つの取引で更新しないと、写しに古い名前が残ることを確認する。 |

固定された負荷と候補から設計を選ぶ代替評価。任意の索引設計、実行計画の性能測定、村名の複製についての自由な説明は評価外。台帳全体を読むと４頁、索引だけで答えられると１頁を読む模型を使う。追加ごとに台帳１頁と、索引１冊につき１頁を書き込むと仮定する。実 DBMS の複合索引に対するスキップスキャン、分割、キャッシュ、可視性マップや統計の入出力は含めない。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字117〜119頁、[PostgreSQL の索引のみの走査](https://www.postgresql.org/docs/18/indexes-index-only-scans.html) と[複合索引](https://www.postgresql.org/docs/18/indexes-multicolumn.html)、[SQLite の問い合わせ計画](https://www.sqlite.org/queryplanner.html)。
- `node scripts/check-valley-index-tuning.mjs` は SQLite 3.54.1 で通常の索引と２つの被覆索引の計画と結果、追加後の両索引の結果、村名変更３通りの途中状態と取り消し・確定を照合した。PostgreSQL 独自の可視性確認は教材の模型を `tests/valley-index-tuning.test.js` で検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。誤った列と更新が漏れた写しを差し戻し、全７段階を進めた。キーボードでの試行、選択の途中保存、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-index-tuning.playwright.js`
