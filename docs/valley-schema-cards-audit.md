# 薬草台帳の決まりと変更の記録を作る

谷の依頼 `valley-schema-cards` は「問い合わせの札を組み立てる」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Querying KA Core トピック 3a、学習成果 4（印字118頁） | ３行の台帳に必要な CREATE TABLE の５つの定義を選ぶ。０束の追加、欠損、負数、重複、参照先の欠落を独立した試行で確認する。更新で発火する条件と記録する OLD・NEW の値を選び、削除では OLD の札番号と束数を別表に保存する。 |
| DM-Querying KA Core トピック 3b、学習成果 5（印字118頁） | INSERT で重複しない行を追加し、条件付き UPDATE で１行だけを変える。全行を対象にした文が制約違反になった場合、最初に変更された行も元に戻る。DELETE と保管用トリガの結果を比較する。 |
| DM-Relational CS Core 学習成果 3（印字117頁） | 札番号の主キー、村番号の外部キー、村と薬草の複合一意性、必須欄、束数の値域を要件から選ぶ。各制約がない場合も試せる。 |

SQL の札と実行結果を使う代替評価。ゲームは固定のデータと選択肢を解釈し、本物の SQL エンジンでの照合は開発時に行う。SQL の自由記述、表やトリガの任意の設計、遅延制約、競合解決の設定、複数行の文に対するトリガの実行順は評価外。SQLite では外部キーを有効に設定し、厳密な型を指定する STRICT の表を使う。負の束数の例は CHECK の既定の競合解決を使う。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字117・118頁、[SQLite の表定義](https://sqlite.org/lang_createtable.html)、[外部キー](https://sqlite.org/foreignkeys.html)、[トリガ](https://sqlite.org/lang_createtrigger.html)、[競合解決](https://sqlite.org/lang_conflict.html)。
- `node scripts/check-valley-schema-cards.mjs` は64通りの表定義、９通りの行の変更、20通りのトリガ試行を SQLite 3.53.4 と比較した。 `tests/valley-schema-cards.test.js` は境界、拒否時の巻き戻し、変更前後の記録、誤答と達成判定を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。重複を許さない条件の誤答からの修正、途中再開、全６段階、制約違反からの修正、キーボードでの試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-schema-cards.playwright.js`
