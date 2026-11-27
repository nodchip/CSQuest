# DM-Querying：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.118。[既存の調査](dm-querying.md)、依頼の実装とテストを照合した。状態は[追跡方法](coverage-status.md)に従う。原典の 1・3 は子項目ごとに追跡し、集計で親子を重複させない。ゲーム内の札の操作で、SQL や実プログラムを書く能力を直接評価したとは主張しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---|---|---|---|---|
| 1a | CS Core | 対話的な SQL 問い合わせの実行 | 検証済み | 依頼 `valley-query-cards` で札から文を組み、結果を表示して条件を変えられる。ゲームは固定模型で、画面に出る文を SQLite で照合した。 |
| 1b | CS Core | プログラムからの SQL 実行 | 検証済み | `valley-program-query` で文と値を区別して渡し、返った行を反復してからカーソルを閉じる。 |
| 2 | KA Core | 関係代数 | 検証済み | `valley-query-cards` で選択・射影・直積・結合・別名・和・共通部分・差・除算を SQL と比較する。式の自由構成と同値変形の証明は評価外。 |
| 3a | KA Core | 制約を含む SQL データ定義 | 検証済み | `valley-schema-cards` で列の定義と制約を選び、追加に通る行と拒否する行を比較する。 |
| 3b | KA Core | SQL の更新操作 | 検証済み | `valley-schema-cards` で追加、対象を指定した更新、削除を試す。更新での制約違反も検査する。 |
| 4 | Non-core | 関係論理 | 検証済み | 存在、全称、空の配達、結果の変数を名簿で限定する否定を比較する。 |
| 5 | Non-core | QBE と第４世代環境 | 検証済み | 絞り込みの条件と出力する欄を選び、同じ条件の別出力と同じ出力の別条件を比べ、QBE と帳票の関係を説明する。 |
| 6 | Non-core | 一般言語からの非手続き問い合わせの呼出し | 検証済み | `valley-program-query` で Python のライブラリと C の埋め込み SQL を、同じ台帳と条件で比べる。 |
| 7 | Non-core | XPath・SPARQL などの問い合わせ言語 | 検証済み | XPath の子の経路、属性の述語、同じ名前の別節と、SPARQL 基本グラフパターンの共有変数、識別子、該当なしを比べる。 |
| 8 | Non-core | ストアドプロシージャ | 検証済み | 既存の手続きへ渡す引数と呼出しの権限、呼出し後の在庫判定、処理共有の利点を比較する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 選択・射影・結合・和・共通・差・除算を含む SQL を作る | ゲーム内の代替評価を検証済み | `valley-query-cards` で選択・射影・結合の句を並べ、和・共通・差・除算で適する句を選ぶ。SQL の自由記述は評価外。 |
| 2 | CS Core | 入れ子の問い合わせの相関を判別 | ゲーム内の代替評価を検証済み | `valley-program-query` で、内側の SELECT が外側の別名を参照するかを文から判断する。結果が等しく相関の有無が異なる固定例を含む。 |
| 3 | CS Core | プログラムで取得結果を反復 | ゲーム内の代替評価を検証済み | `valley-program-query` で終端まで１行ずつ処理する方法を選び、０・１・２行で集計を試す。反復処理の自由記述は評価外。 |
| 4 | KA Core | 制約と削除・更新トリガを含むスキーマを SQL で定義 | ゲーム内の代替評価を検証済み | `valley-schema-cards` で制約を組み立て、発火条件と変更前後の記録に合うトリガを選ぶ。SQL の自由記述は評価外。 |
| 5 | KA Core | 組を更新する SQL を作る | ゲーム内の代替評価を検証済み | `valley-schema-cards` で WHERE と更新値の組を選び、制約違反で元の行が保持される場合を試す。任意の式の記述は評価外。 |

依頼664・125・462・463・465の固定例と限界は [問い合わせの記録](dm-querying.md) を参照。関連する `tests/query-rewrite.test.js`、`tests/roster-projection.test.js`、`tests/correlated-query.test.js`、`tests/result-cursor.test.js`、`tests/null-constraint.test.js` は各例の結果・復元等を検査するが、大学水準の問い合わせ作成能力を証明するものではない。

依頼1073は [SQLite の NULL を含む式](https://www.sqlite.org/lang_expr.html)と [既定の ABORT による制約違反](https://www.sqlite.org/conflict.html)を参考に、４行の固定模型で条件・更新・取消しを操作する。条件式の不明は対象とせず、NULL の加算は NULL、０以上の CHECK に対する NULL は許される。制約違反時はその文の更新を戻すが、別の競合解決方式や過去の文の扱いは模型化しない。`node scripts/check-ledger-update.mjs` は Python の SQLite と15条件の結果・成功時の対象件数を照合し、取消しも SQLite で確認する。2026-11-03、SQLite 3.50.4 で一致。実 SQL の記述、接続、同時更新は評価しない。

依頼1293は [PostgreSQL の手続き定義](https://www.postgresql.org/docs/current/sql-createprocedure.html)と[呼出し](https://www.postgresql.org/docs/current/sql-call.html)を参考に、保存された手続きへの引数と呼出し権限を扱う。５束から始まる独立した４試行で、許可されていなければ手続きを実行せず、許可された場合は数量を在庫と比較する。`tests/stored-procedure.test.js` は４条件・誤答・復元を検査。架空の条件付き更新であり、実 DB での手続き作成、権限やトランザクションの設定は評価しない。

依頼1295は [IBM の QBE の説明](https://public.dhe.ibm.com/software/data/qmf/xhtml/QMFusing/dsqk2mst11.htm)と[Cornell の存在条件の例](https://www.cs.cornell.edu/~ross/publications/proofgen/proofgen_tate_popl10_tr.pdf)を参考に、４行と５行の２つの配達台帳について条件・返す項目を選ぶ。条件に合う配達がある村を重複なく求め、全配達が条件に合うことと区別する。同じ結果になった２条件が別の日には異なる例も試せる。`tests/example-query.test.js` は36条件の結果、固定の境界・誤答・旧形式を含む復元・達成を検査。`node scripts/check-example-query.mjs` は SQLite と36条件の順序を除く結果を照合する。一般の関係論理、実際の QBE・第４世代環境や問い合わせ言語の記述は評価しない。

依頼 `valley-query-cards` の操作、SQLite 照合、評価の限界は[問い合わせの札を組み立てる](valley-query-cards-audit.md)を参照。

依頼 `valley-schema-cards` の操作、SQLite 照合、評価の限界は[薬草台帳の決まりと変更の記録を作る](valley-schema-cards-audit.md)を参照。

依頼 `valley-program-query` の操作、SQLite 照合、評価の限界は[配達係の道具から台帳を調べる](valley-program-query-audit.md)を参照。

依頼 `valley-example-ledger` の操作、検証、評価の範囲は[配達の条件を札で組み立てる](valley-example-ledger-audit.md)を参照。

依頼 `valley-paths-and-links` の操作、検証、評価の範囲は[入れ子の札とつながりから探す](valley-paths-and-links-audit.md)を参照。

依頼 `valley-procedure-calls` の操作、検証、評価の範囲は[二つの窓口で同じ取り置き手続きを使う](valley-procedure-calls-audit.md)を参照。
