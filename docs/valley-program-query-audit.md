# 配達係の道具から台帳を調べる

谷の依頼 `valley-program-query` は「薬草台帳の決まりと変更の記録を作る」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典（印字118頁） | 体験と判定 |
| --- | --- |
| DM-Querying CS Core トピック 1b、学習成果 3 | Python の sqlite3 に SELECT と２つの値を渡す。値の順序、個数違いを試し、２行・１行・０行を反復して束数を加える。先頭の１行だけを読む操作、束数のかわりに行数を数える操作と比較する。正常時と取得エラー時にカーソルを閉じる順番を組み立てる。 |
| DM-Querying CS Core 学習成果 2 | 外側の村を内側の WHERE が参照する EXISTS、内側が独立している EXISTS、内側に外側の別名を含まない IN を見比べる。空の台帳で結果が一致する場合や、同じ村を返しても相関の有無が異なる場合がある。 |
| DM-Querying Non-core トピック 6 | ライブラリに文と値を渡す Python の方式と、C の変数を :town、:minimum で参照する PostgreSQL の埋め込み SQL を比べる。札を選んで、引用符内のリテラルや固定の束数では要求が変わったときに結果も変えられないことを確かめる。 |

ゲームは固定の文と処理を解釈する。SQL や一般言語の自由記述、接続とエラー処理の実装、C の前処理・コンパイル・PostgreSQL 接続は評価外。Python でのカーソル利用と文の結果は SQLite で照合した。埋め込み SQL の宣言は PostgreSQL の ECPG 資料と比べ、内側の SELECT の名付きパラメータと出力を SQLite で代替確認した。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字118頁、[Python sqlite3](https://docs.python.org/3/library/sqlite3.html)、[Python DB-API](https://peps.python.org/pep-0249/)、[ECPG の命令](https://www.postgresql.org/docs/17/ecpg-commands.html)と[ホスト変数](https://www.postgresql.org/docs/17/ecpg-variables.html)、[PostgreSQL の部分問い合わせ](https://www.postgresql.org/docs/17/functions-subquery.html)。
- `node scripts/check-valley-program-query.mjs` は位置と名前による値の受け渡し、反復、部分問い合わせの33通りを SQLite 3.53.4 と比較した。 `tests/valley-program-query.test.js` は２値、空結果、早期終了、解放、相関の区別と達成判定を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。引数の順と相関の誤答からの修正、札を並べている途中の再開、全６段階、キーボードでの試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-program-query.playwright.js`

## 現在の冒険での操作

既存の台帳の値の受け渡し、束数集計、状態を変えた帳面での検索を再利用する。受け口の終了時点を模型で確かめる。Pythonのsqlite3、Cの埋め込みSQLおよびSQLの相関・非相関の実行は旧来の照合結果を参照し、任意の文の作成は評価しない。
