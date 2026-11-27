# 配達札を探しやすい索引を作る

谷の依頼 `valley-ledger-indexes` は「配達札のページを詰めて読み直す」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Processing KA Core トピック 2a（印字118頁）、学習成果 1（印字119頁）の B+ 木 | 葉が満杯になったら、右側の最初の鍵を親へ写す。案内から20の葉に進んで、葉のリンクをたどって50まで読む。最低１鍵の葉を空にした場合、隣が２鍵なら１鍵を移し、隣が１鍵なら葉を結合する例を確かめる。 |
| DM-Processing KA Core トピック 2b（印字118頁）、トピック 3b・学習成果 1（印字119頁）のハッシュ | 固定数の桶に行本体を入れ、衝突すると追加頁をつなぐ。索引は行の場所を指す構成と区別する。拡張可能なハッシュは満杯の桶だけを分け、案内と桶が同じ深さなら案内を倍増させる。一致では１桶、範囲ではこの模型の４桶を読む。 |
| DM-Processing KA Core トピック 2c、学習成果 2（印字119頁） | 村が一致し束数が10以上のときと、村を問わないときで列順を選ぶ。３通りの CREATE INDEX で同じ検索結果が得られることと、索引で使える条件が変わることを確かめる。 |

固定の鍵と表を使う代替評価。削除は２葉のみの典型例を対象とする。複数階に伝わる削除、重複鍵用の索引項目、同時更新、動的ハッシュの縮小、任意の SQL 記述、製品の実行時性能は評価外。ゲーム内で候補数を計算し、SQLite で列順と取得結果、条件が索引に使われることを別途照合する。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字118・119頁、[CMU の木索引](https://15445.courses.cs.cmu.edu/spring2024/notes/08-trees.pdf)と[ハッシュ表](https://15445.courses.cs.cmu.edu/spring2024/notes/07-hashtables.pdf)、[SQLite の CREATE INDEX](https://www.sqlite.org/lang_createindex.html)と[問い合わせ計画](https://www.sqlite.org/queryplanner.html)。
- `node scripts/check-valley-ledger-indexes.mjs` は SQLite 3.53.4 で３つの索引の列順と２条件ずつの６結果を確認した。複合索引の一致・範囲条件は EXPLAIN QUERY PLAN でも確認した。 `tests/valley-ledger-indexes.test.js` は葉の境目、削除例、桶の追加頁と検索、達成判定を検査する。 `tests/bplus-tree.test.js` と `tests/hash-directory.test.js` はそれぞれ６鍵の720挿入順を照合する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。葉・追加頁・索引の列順で誤答から修正し、途中再開、全７段階、キーボードでの試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-ledger-indexes.playwright.js`
