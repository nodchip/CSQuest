# 窓口の配達と月の集計を支える

CS2023 の DM-Unstructured を扱う。個別の配達の選択・変更と全行を読む集計、更新後の控え、三つの製品での半構造データの操作を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 窓口と報告 | 小範囲の読取り・更新と、村ごと・全村の集計 | 固定の受領記録、既存 documentTotal |
| トレードオフ | 更新・追加・削除で全村10→11→13→12、控えは再作成まで10 | 既存 documentWorkloadStep、固定の集計模型 |
| 製品の例 | JSONB #>>、MongoDB $set、Snowflake FLATTEN の異なる演算 | 各製品の公式文書 |

固定例の操作と結果を評価する。実 DB の操作、並行書込み、実データでの所要時間・費用、製品の優劣や適用判断、自由なクエリの記述は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL の JSON 関数と演算子](https://www.postgresql.org/docs/current/functions-json.html)
- [MongoDB の $set](https://www.mongodb.com/docs/manual/reference/operator/update/set/)
- [Snowflake の FLATTEN](https://docs.snowflake.com/en/sql-reference/functions/flatten)

## 現在の冒険での操作

既存の文書台帳の模型の状態を更新し、保存した控えと現在の束数を比較する。読み出し、更新、展開を小さな模型で選び、既存の値を参照する。実環境のデータベースや製品の性能を計測せず、自由な問い合わせ作成は評価しない。
