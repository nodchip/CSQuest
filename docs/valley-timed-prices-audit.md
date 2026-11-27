# 注文を、その時の単価と結び付ける

CS2023 の DM-Modeling を扱う。時刻が変わる単価の結合と区間集計を試し、集計を各行に付ける機能と、条件で台帳を更新する機能を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 有効な単価 | 四件を同時刻と、発生時刻以前の最新単価で結び、各区間の束数と代金を比較 | timedAggregate。SQLite 3.53.4 の相関副問い合わせで照合 |
| 元の行を残した累計 | 発生時刻・ID順に一行ずつ足す場合の累計を2、5、6、10と確認 | PostgreSQL のウィンドウ関数。SQLite 3.53.4 の ROWS で照合 |
| 条件で更新・追加 | 通知に一致する既存行の更新と新規の行の追加、他の行を保つ固定の結果 | PostgreSQL MERGE の条件付き操作 |

固定した時刻と一部通知の操作による代替評価。自由な SQL 記述、SQL のすべての拡張、製品ごとの並行更新・仕様、時差や全時系列データでの性能は評価しない。MERGE による変更は模型で扱う。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL ウィンドウ関数](https://www.postgresql.org/docs/current/tutorial-window.html)
- [PostgreSQL MERGE](https://www.postgresql.org/docs/current/sql-merge.html)
