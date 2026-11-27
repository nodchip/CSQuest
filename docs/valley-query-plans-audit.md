# 配達札を早く見つける順番を考える

谷の依頼 `valley-query-plans` は「少ない机で表を並べ替えて照らし合わせる」を達成すると「荷物と届け先を確かめる」から受けられる。

| CS2023 原典（印字119頁） | 体験と判定 |
| --- | --- |
| DM-Processing KA Core トピック 4b・6a | 全件走査と日数の索引による範囲走査で同じ札を返す。狭い範囲では８頁と２頁、全件が該当するときは８頁と９頁。無関係な種類の索引で本が漏れることも確認する。 |
| DM-Processing KA Core トピック 6c、学習成果 6 | 等幅の区間で均一とした範囲選択の推定は1.8行、実際は１行。独立とした２条件の推定は４行、実際は７行。鍵の偏りと重なりを省いた結合の推定は12組、実際は17組。見積もりを選び実数と比較する。 |
| DM-Processing KA Core トピック 5・6b、学習成果 5 | 右深の内部結合 `札 ⋈ (村 ⋈ 地区)` から、札と地区の条件を各入力に移した左深の `(札 ⋈ 村) ⋈ 地区` を選ぶ。村番号を結合まで保持し、入れ子結合の中間結果を一行ずつ渡す。外部結合では条件を右の入力や ON に置く場合と、結合後の WHERE に置く場合を比較する。 |

指定された関係代数の変換と選択率の計算を、札の選択と実行結果の確認で代替する。任意の式の導出・記述、列が欠損したデータの選択率推定、実行エンジンの探索や実測は評価外。台帳は索引が各１頁で、同じ台帳頁は重ねて数えない固定の模型。左深でも整列やハッシュ表の構築を必要とする演算では待ちが発生しうる。教材の待ちや頁数は最適化器の実測値と区別する。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字119頁、[System R のアクセス経路選択論文](https://research.ibm.com/publications/access-path-selection-in-a-relational-database-management-system)、[PostgreSQL の行数推定例](https://www.postgresql.org/docs/18/row-estimation-examples.html)。
- `node scripts/check-valley-query-plans.mjs` は SQLite 3.54.1 で22通りの境界、実際の条件一致行数と結合組数、内部結合２式と左外部結合３式の結果を照合した。`tests/valley-query-plans.test.js` は読み取る頁、見積もり、中間結果の順、誤選択を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。誤った索引と結合キーの欠落を差し戻し、全７段階を進めた。キーボードでの試行、選択の途中保存、達成ダイアログと依頼専用の結末絵、達成状態の再開も検査した。 `scripts/valley-query-plans.playwright.js`
