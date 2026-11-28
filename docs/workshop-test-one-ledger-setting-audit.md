# 台帳を探す速さを、設定を一つずつ変えて測る

CS2023 の SF-Evaluation を扱う。実験はPythonのsqlite3からSELECT count(*),sum(a.v+b.v) FROM a JOIN b ON a.k=b.kを呼び、返り値を取得するまでを測った。各表のキーは同じ範囲で、行を入れた順は逆。比較は問いと入力をそろえ、設定を変えた結果を判定する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 測る条件を組む | 代替 | 同じ問い合わせと答え、切り替える設定、経過時間と計画の測定区間を順番カードで組み立てる。 |
| SQLiteの実験記録 | 代替 | SQLite 3.53.4のローカルファイルに二表を作り、automatic_indexのオンとオフを交互順で測った。答えとEXPLAIN QUERY PLANを確認し、先の一組を除いた各5回の中央値を表示する。 |

ゲームでは用意した設定と手順を選び、実測記録を解釈する代替を行う。任意のSQLite操作や実験の記述を評価しない。実測は一環境で、OSキャッシュを落とした試験や別インデックス・別データへの一般化はしていない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite automatic_index](https://sqlite.org/pragma.html#pragma_automatic_index)
- [SQLite EXPLAIN QUERY PLAN](https://sqlite.org/eqp.html)
