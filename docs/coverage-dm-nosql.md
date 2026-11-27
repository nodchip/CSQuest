# DM-NoSQL：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.120–121。[追跡方法](coverage-status.md)に従う。未照合は未実装の証拠ではない。固定模型は実製品の機能・性能や一般の分散保証を示さない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | NoSQL の動機 | 検証済み | `valley-document-model` で村の表示が使う入れ子を一つの文書にする場合と、複数の表の行から組み立てる場合を比べる。 |
| 2 | KA Core | キー・バリューと文書モデル | 検証済み | `valley-document-model` で番号で値を取得する方法と、複数の明細を持つ文書の取得・集計を比べる。 |
| 3 | Non-core | 保存方式 | 検証済み | キー・バリュー、オブジェクトの鍵と接頭辞、元資料・加工した表と目録を持つデータレイクの仕事を区別する。 |
| 4 | Non-core | 分割と複製 | 検証済み | 範囲と奇偶で四鍵を分け、同じ件数の鍵でも読取り負荷が異なる場合と、同じ鍵の複製を比べる。 |
| 5 | Non-core | グラフ DB | 検証済み | 頂点、種類と向きのある辺、属性、二辺のパターンと経路を手掛かりに、指定の棚に着く人の重複を除く。 |
| 6 | Non-core | 更新・読取り、クォーラムと CAP | 検証済み | 更新が届く前に古い値を返す場合と保留する場合、クォーラムの交差と応答不足、分断下で保証が両立しない範囲を確認する。 |
| 7 | Non-core | MapReduce と段階的処理 | 検証済み | `valley-map-reduce` でMapReduce の振り分けを操作し、二段階の集計と再送を除いた追加更新を試す。 |
| 8 | Non-core | クラウド保存等の事例と NoSQL が不適な場合 | 検証済み | S3 のオブジェクト取得、Neo4j の関係をたどる例、複数表と取引を扱う関係 DB の条件を選び比較する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 関係 DB より NoSQL を使う用途を設計 | ゲーム内の代替評価を検証済み | `valley-document-model` で限定された明細を村ごとに一緒に読む用途と、表をまたぐ照会を比較して方式を選ぶ。 |
| 2 | KA Core | キー・バリューと文書モデルの特徴を説明 | ゲーム内の代替評価を検証済み | `valley-document-model` でキーの一意性と取得、文書の項目と入れ子を使う問合せの違いを確認する。 |

依頼189〜193の前提は [DM-NoSQL](dm-nosql.md) を参照。`tests/nosql-models.test.js`、`tests/replica-lag.test.js`、`tests/shard-routing.test.js`、`tests/graph-records.test.js`、`tests/quorum.test.js` は各固定模型を検査する。

依頼189の追加比較では、単一鍵の読書きのみを要する用途と、複数記録の一括確定・結合を要する用途について、機能を明示した２つの架空の箱を選ぶ。後者では例の鍵の箱は条件を満たさないが、NoSQL 全般の制約ではない。例えば [DynamoDB の複数項目取引](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transactions.html)がある。`tests/storage-choice.test.js` は選択肢と旧形式の保存・復元を検査する。実製品の比較や一般の設計は未評価。

同じ依頼では４個の架空オブジェクトについて、`north/` の接頭辞と鍵全体の違いを操作する。[Amazon S3 の鍵](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html)に基づく固定例で、`tests/object-archive.test.js` は接頭辞と旧記録の復元を検査する。実際のバケット操作やアクセス管理は未評価。

削除対象の候補の比較では、`north/` に一致する２件と `north` に一致する３件を表示する。実際の削除は行わない。対象を列挙する固定模型であり、実サービスの一覧や一括処理の仕様を再現するものではない。

依頼 `valley-document-model` の操作、外部実装との照合、評価の限界は[村の配達の控えをしまう場所を決める](valley-document-model-audit.md)を参照。

依頼 `valley-map-reduce` の操作、SQLite 照合、評価の限界は[いくつもの配達台帳を分担して集計する](valley-map-reduce-audit.md)を参照。

依頼 `valley-archive-storage` の操作、検証、評価の範囲は[地図と台帳を入れる倉庫を整える](valley-archive-storage-audit.md)を参照。

依頼 `valley-partitioned-storage` の操作、検証、評価の範囲は[台帳を分け、連絡が途切れた時の返事を決める](valley-partitioned-storage-audit.md)を参照。

依頼 `valley-graph-supplies` の操作、検証、評価の範囲は[見本をたどり、冬と夏の棚の係を探す](valley-graph-supplies-audit.md)を参照。
