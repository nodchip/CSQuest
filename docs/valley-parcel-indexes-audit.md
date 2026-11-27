# 配達の札に四つの索引を使う

CS2023 の DM-Unstructured を扱う。配達文書の順序付きフィールド、区画の要約、確率的な分類の要約、入れ子のタグを索引で調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| B+木と区画要約 | 境目から範囲走査。最大値で区画を除外して本文を検査。最大値の更新漏れを比較 | PostgreSQL B-tree、BRIN、既存 findBplus と skipAfterUpdate |
| Bloom フィルタ | 月草を選別し、薬草では偽陽性、炎を除外 | PostgreSQL bloom、既存 bloomMaybe |
| 転置索引とビット列 | 入れ子の分類で番号を引き、AND・ORと連続区間を比較 | IR Book、PostgreSQL JSONB の GIN、固定の bitmapRuns |

固定データ・単純な連続長符号化の評価。実 DB の索引構築、挿入・削除のランタイム、偽陽性率、WAH などの実圧縮方式の実装と容量は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL Index Types](https://www.postgresql.org/docs/current/indexes-types.html)
- [PostgreSQL BRIN](https://www.postgresql.org/docs/current/brin.html)
- [PostgreSQL bloom](https://www.postgresql.org/docs/current/bloom.html)
- [PostgreSQL JSON Types](https://www.postgresql.org/docs/current/datatype-json.html)
- [Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/information-retrieval-book.html)
