# DM-Modeling：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.116–117。[既存の調査](dm-modeling.md)、該当する依頼の実装・検証を照合した。状態は[追跡方法](coverage-status.md)に従う。原典の 6・8 は子項目を個別に記し、集計時に親子を重複させない。選択操作は実際のモデルの自由な設計や記述を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | データモデリング | 検証済み | `valley-er-model` で登録所の要件から実体、関係、受付時刻、参加件数を選び、登録の制約まで試す。 |
| 2 | CS Core | 関係データモデル | 検証済み | `valley-er-model` で関係、スキーマ、属性、値域、組、キーと制約を登録例で比べる。 |
| 3 | KA Core | ER・UML などの概念モデル | 検証済み | `valley-er-model` でER の実体・関係・属性と、両端の最小・最大の参加件数を図にする。 |
| 4 | KA Core | 半構造化データモデルとスキーマ | 検証済み | `valley-document-model` で入れ子の明細と任意の備考に JSON Schema の規則を選び、型と欠損を試す。 |
| 5 | Non-core | 表計算モデル | 検証済み | 相対・絶対・混合参照、二方向のコピー、再計算、条件に使う値と合計範囲、循環参照を固定の表で比較する。 |
| 6 | Non-core | オブジェクト指向モデル | 未照合 | 関連するオブジェクトの例とデータモデルとの対応は未確認。 |
| 6a | Non-core | GraphQL | 検証済み | 型のあるオブジェクトと基本の値の欄、子の選択、対象を選ぶ引数、未選択と nullable の結果、権限の違いを確かめる。 |
| 7 | Non-core | SQL の新機能 | 検証済み | ウィンドウ関数で同時刻を含む行に累計を付け、MERGE を用いて既存の行の更新・新しい行の追加を分ける例を試す。 |
| 8a | Non-core | 時系列の集計・結合 | 検証済み | 同時刻で結合する場合と発生時刻以前の最新単価で結ぶ場合、時刻の区間集計と遅れた注文を比較する。 |
| 8b | Non-core | グラフデータとリンクの走査 | 検証済み | 種類と向きを持つ二辺をたどり、見本棚ごとの経路と重複のない採取者を数える。 |
| 8c | Non-core | 実体化ビューや特殊構造による生データアクセスの効率化 | 検証済み | 保存した集計を更新前後で比べ、ビットマップの照合と HyperLogLog のレジスタ更新や標準誤差の目安を試す。 |
| 8d | Non-core | 地理空間データ | 検証済み | 点・線・多角形、座標系と距離の単位、500m以内の候補と実距離、境界を含む判定と含まない判定を比較する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 関係モデルの構成要素を説明 | ゲーム内の代替評価を検証済み | `valley-er-model` で表とスキーマ、組、値域、キーと制約の説明を選ぶ。自由記述は評価外。 |
| 2 | CS Core | １対１・１対多・多対多を関係モデルで表す | ゲーム内の代替評価を検証済み | `valley-er-model` で所属、紋章の貸出、依頼への参加の３種類の対応を異なる制約で実現する。 |
| 3 | KA Core | ER など関係以外のモデルの構成要素を説明 | ゲーム内の代替評価を検証済み | `valley-er-model` で何が実体か、関係の属性はどこに付くか、最小・最大参加数はどう表すかを選ぶ。 |
| 4 | KA Core | 与えられた環境を概念モデルで表す | ゲーム内の代替評価を検証済み | `valley-er-model` で指定された登録所の概念図を組み立てる。任意の図の作成は評価外。 |
| 5 | KA Core | 与えられた環境を文書型またはキー値型で表す | ゲーム内の代替評価を検証済み | `valley-document-model` で読む単位をもとに村の文書と番号で取り出す控えを設計する。自由な設計は評価外。 |

依頼101・102の制約と３方式は [対応記録](dm-modeling.md) にある通り SQLite と照合した。依頼189の２方式の更新前後と途中記録は `tests/nosql-models.test.js`、表現形式の選択は `tests/data-formats.test.js` が対象。これらの固定例は、原典の各項目全体や実データモデルの自由な設計を証明しない。

依頼101の追加例は、冒険者と依頼の双方について０件を許す多対多の参加と、参加の組に付く受付時刻を選ぶ。[Virginia Tech の ER 関係](https://opendsa.cs.vt.edu/ODSA/Books/Database/html/ERDRelationships.html)を参照。１組の重複は許さず、同じ組での複数回の参加、図記法や自由なモデル作成は扱わない。

依頼189の札の規則では、村と束数の必須・束数の非負整数・備考の必須を個別に切り替える。村と備考は存在すれば文字という固定条件。必須の有無は型の検査とは別であり、備考なしと数値の備考を区別する。[JSON Schema のオブジェクト](https://json-schema.org/understanding-json-schema/reference/object)と[数値](https://json-schema.org/understanding-json-schema/reference/numeric)を参照。これは限られた規則の模型であり、実際の JSON やスキーマの記述・一般の処理は扱わない。

依頼1074は [PostgreSQL の実体化ビュー](https://www.postgresql.org/docs/current/rules-materializedviews.html)を参考に、固定の取引と価格を同時刻または時刻以前の最新価格で結び、半開区間 [0,3)・[3,6) の数量と金額を集計する。遅れた取引の追加前後と保存済み集計の更新を比較する。空の区間は表示上０、読取数は価格の探索・保存・更新費用を含まない模型上の行数。`node scripts/check-timed-ledger.mjs` は SQLite 3.50.4 の相関副問合せと保存済み表で集計を照合する。実体化ビューの実行、差分更新、実測性能や一般の時系列処理は評価しない。

依頼1168は [GraphQL の照会](https://graphql.org/learn/queries/)と[検証](https://www.graphql.org/learn/validation/)を参考に、冒険者と所属先の固定型の項目を選び、入れ子の結果や所属なしの null を比較する。`tests/graphql-selection.test.js` は２人・32種類の項目集合の形と検査、保存・達成を検査。実クエリの記述、通信、一般のスキーマやエラー・権限は未評価。

依頼1170は固定の緯度経度を球面上の領域として扱い、正距円筒・球面メルカトルの座標と見え方を比較する。出典と検査、模型の限界は [GIT-Visualization](coverage-git-visualization.md) を参照。

依頼1228は [Microsoft の参照の説明](https://support.microsoft.com/en-us/excel/switch-between-relative-absolute-and-mixed-references)を参考に、２行の乗算で相対・絶対参照の４設定と２種類の値の変更を比較する。固定された下方向コピーと、コピー済み式の参照先を変更したときの自動再計算を模型化する。[Microsoft の再計算の説明](https://support.microsoft.com/en-us/excel/change-formula-recalculation-iteration-or-precision-in-excel)を参照。既存の途中記録はコピー済み式なしとして復元する。`tests/sheet-lantern.test.js` で全16入力・設定、自動再計算、旧記録の復元と達成を検査し、配信用ビルドで４設定・再開・値の変更と320・390・1280px幅、キーボード操作を確認。一般の関数、混合参照、循環参照、実際の表計算ファイルは未評価。

依頼192は有向ラベル付きの固定グラフで「集める」「使う」の順に２辺を操作し、２症状のすべての経路と重複を除いた薬師を選ぶ。原典 DM-Modeling のグラフデータとリンク走査に対応する固定例として照合し、既存テストと配信用画面で両症状の達成を確認した。一般の経路長・グラフ問合せ言語や実 DB は未評価。

依頼 `valley-er-model` の操作、SQLite 照合、評価の限界は[登録所の関係を図にして台帳を作る](valley-er-model-audit.md)を参照。

依頼 `valley-document-model` の操作、外部実装との照合、評価の限界は[村の配達の控えをしまう場所を決める](valley-document-model-audit.md)を参照。

依頼 `valley-graph-supplies` の操作、検証、評価の範囲は[見本をたどり、冬と夏の棚の係を探す](valley-graph-supplies-audit.md)を参照。

依頼 `valley-spreadsheet-supplies` の操作、検証、評価の範囲は[薬草の計算表を縦と横に写す](valley-spreadsheet-supplies-audit.md)を参照。

依頼 `valley-object-requests` の操作、検証、評価の範囲は[所属先の札から必要な欄を選ぶ](valley-object-requests-audit.md)を参照。

依頼 `valley-timed-prices` の操作、検証、評価の範囲は[注文を、その時の単価と結び付ける](valley-timed-prices-audit.md)を参照。

依頼 `valley-materialized-counts` の操作、検証、評価の範囲は[元の台帳を何度も読まずに数える](valley-materialized-counts-audit.md)を参照。

依頼 `valley-spatial-shelves` の操作、検証、評価の範囲は[集荷所に近い棚を地図で見つける](valley-spatial-shelves-audit.md)を参照。
