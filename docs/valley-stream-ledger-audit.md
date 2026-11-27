# 遅れて届く報告を台帳に入れる

CS2023 の DM-Core を扱う。遅れがある入力の処理を固定の五場面で試す。時刻窓の既存教材の同じ四報告を使い、新しい銀の記録を追加する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定列と入力 | 必須で一意な番号、整数の数量、再送と内容不一致を別に扱う | PostgreSQL の制約 |
| 時間窓と遅延 | 発生時間ごとの2・2・0と処理時間ごとの1・2・1を再現し、進捗時刻の差2・5で銀を分ける | Apache Flink の時刻と Watermark |
| 障害後の再開と出力 | 入力位置と集計状態をそろえる場合に4件、不一致なら6件または2件。結果の置換と確定の条件も検討 | Apache Flink の障害復旧 |

単一の入力源を扱う模型のため、ウォーターマークを見た発生時刻の最大値から一定値を引いて定め、閉じた窓へは追加しない。実製品ではウォーターマークの発行、保持期限、遅延による再発行、並列入力間の進捗、永続的な入力と出力の保証を設定する。実クエリの記述、Flink の設定、故障時の時間・処理量は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL のデータ制約](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [Apache Flink の時刻](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/)
- [Apache Flink の障害復旧](https://nightlies.apache.org/flink/flink-docs-stable/docs/learn-flink/fault_tolerance/)
