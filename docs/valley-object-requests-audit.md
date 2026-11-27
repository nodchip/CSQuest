# 所属先の札から必要な欄を選ぶ

CS2023 の DM-Modeling を扱う。冒険者の型と所属先の型を定め、固定の情報から必要な項目を選び、入力による絞込みと結果を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 型と選択 | 冒険者と所属先の子の型を確認し、子を選ばない要求と必要な欄を選ぶ要求を比較 | GraphQL のスキーマ、gqlResponse |
| 空の値と未選択 | 同じ種類の要求で所属あり・なし、欄を選ばない場合の結果を確認 | GraphQL の選択集合と nullable の型 |
| 引数と権限 | 番号の入力・該当なし・該当ありを区別。型が欄を許すことと公開できることを分ける | GraphQL の引数、固定の受付の条件 |

型、引数、選択に関する固定模型。実クエリの記述、変数を含む一般の妥当性、複数の実装でのエラー処理、ネットワーク、権限の実装や強度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GraphQL スキーマと型](https://graphql.org/learn/schema/)
- [GraphQL クエリ](https://graphql.org/learn/queries/)
