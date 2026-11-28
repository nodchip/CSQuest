# 便を番号で探したり、東門の便を時刻順に並べたりできる記録を設計しよう

CS2023 の SE-Design を扱う。工房は働きの境目と確認する条件を整理しました。

## 検証の根拠

- 番号で一件を得る／指定した便のIDと時刻／一意のIDをキーにする表、または番号で参照する辞書、門と時刻で一覧／同じ門にある便を時刻順に返す／門を先、時刻を次にする索引を検討、やり直した後も読む／保存した正式な予約や便を読み戻す／一時のメモリーと永続保存を区別。
- 索引を作る前／表を走査し、時刻順のために一時の木を使った／東：便3 14時、便4 16時、便1 18時、門と時刻の索引を使う／指定した門から索引を探索／同じ便3、4、1を返した、ファイルを閉じて開き直す／保存した正式な記録と索引を使用／同じ便と時刻を返した。
- SQLite 3.53.4、trips(id,gate,hour) ４行。索引前は SCAN trips ／ USE TEMP B-TREE FOR ORDER BY。複合索引の後は SEARCH trips USING COVERING INDEX trips_gate_hour (gate=?)。同じファイルを再読込し、東門のIDと時刻が3・14時、4・16時、1・18時になったことを確認。
- ブラウザーの操作でも、条件を選び、基準の結果と対照になる結果を読み比べた。

４便のSQLiteです。実負荷、更新の競合、クラッシュ回復、任意のDBの設計は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite: EXPLAIN QUERY PLAN](https://sqlite.org/eqp.html)
- [SQLite: Query Planning](https://sqlite.org/queryplanner.html)
