# 二つの窓口で薬草台帳を守る

谷の依頼 `valley-transaction-rules` は「薬草台帳の決まりと変更の記録を作る」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Core CS Core トピック 5、学習成果 6（印字116頁）と DM-Internals KA Core トピック 2b、学習成果 2（印字120頁） | 既存の ACID 教材の４つの場面を再利用する。途中の失敗なら両方を取り消す、条件に合わなければ取引を拒否する、同時注文を直列と同じ結果にする、停止後に復元できる記録を残してから確定する、という対策を選ぶ。対策を選ばなかった場合と選んだ場合の束数を比較する。 |
| DM-Internals KA Core トピック 2a（印字120頁） | ５束から１束への未確定変更と取消し、確定された束数の変更と行の追加、２人の書き込みが異なる行に行われる休憩の競合で、適する分離水準を選ぶ。窓口が無人になる結果を確かめ、直列化失敗後は取引全体をやり直す。 |

固定の操作で SQL 標準の分離水準の最低保証と PostgreSQL の挙動を区別する。PostgreSQL の READ UNCOMMITTED は READ COMMITTED と同じで、REPEATABLE READ はファントムを防ぐ。一方で、同時進行する複数の取引が別の行を書き換えて全体の制約を壊す可能性は残る。SERIALIZABLE の試行は南が取り消される一例。実 DB のスケジュール、消える側の取引、電源障害、自由な列挙・説明は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字116・120頁、[CMU のトランザクション講義](https://15445.courses.cs.cmu.edu/spring2024/slides/16-concurrencycontrol.pdf)、[PostgreSQL の分離水準](https://www.postgresql.org/docs/17/transaction-iso.html)と[再試行](https://www.postgresql.org/docs/17/mvcc-serialization-failure-handling.html)、[SQLite の分離](https://sqlite.org/isolation.html)。
- `node scripts/check-valley-transaction-rules.mjs` は SQLite 3.53.4 の２接続で、共有キャッシュを使った未確定値と取消し、WAL の確定済みの値、固定したスナップショット、次の取引で更新を読む例、開き直したときに確定値が残る例を確認した。PostgreSQL の水準そのものを実行する検証とは区別する。 `tests/valley-transaction-rules.test.js` と `tests/acid-workshop.test.js` は模型の結果、代替評価の条件、達成判定を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。永続性と直列化の誤答と修正、途中再開、全５段階、キーボードによる試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-transaction-rules.playwright.js`

## 現在の冒険での操作

既存の四つの失敗ケースと台帳を読み直す二人、並行する休憩の模型を再利用する。設定を替えた結果を比較する。ゲームで新たにPostgreSQLプロセスを起動したり、一般の取引の分離性を証明したりはしない。
