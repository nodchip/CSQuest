# DM-Core：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.115–116。原典番号・区分を保ち、[データベース基礎の記録](dm-core.md)、関連する依頼の実装・テストを照合した。状態は[追跡方法](coverage-status.md)に従う。

ゲーム内の札や固定模型は、実際の SQL の記述、DBMS の設計・運用や自由な文章による説明を直接評価しない。個別の例の存在を原典項目全体の完成とは扱わない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | データベースシステムの目的と利点 | 検証済み | 記録の検索・共有・条件の管理、整合性、権限、取引と同時更新、維持と費用を比較 |
| 2 | CS Core | データベースシステムの構成要素 | 検証済み | 解析・書き換え・計画・実行、バッファ、保存、取引管理の役割を操作して区別する。[検証記録](valley-database-pipeline-audit.md) |
| 3 | CS Core | 問い合わせ・取引・バッファ・アクセス方法の設計 | 検証済み | 三つの読み方、バッファの再利用と追い出し、取引の確定と取り消しを同じ台帳で比較する。[検証記録](valley-database-pipeline-audit.md) |
| 4 | CS Core | アーキテクチャ、データ独立性と抽象化 | 検証済み | 公開ビューと内部表を区別し、表の分割と索引の変更の前後で同じ問い合わせを実行する。[検証記録](valley-database-pipeline-audit.md) |
| 5 | CS Core | 取引管理 | 検証済み | `valley-transaction-rules` で ACID、確定と取消し、並行する読取り、直列化に失敗した取引の再試行を扱う。 |
| 6 | CS Core | 正規化 | 検証済み | `valley-ledger-normalization` で重複の異常、１欄１値、候補キーと従属性、無損失の分解と正規形を比較する。 |
| 7 | CS Core | 大量データの管理、NoSQL・MapReduce 等 | 検証済み | `valley-map-reduce` で番号の１件取得と全体の分割・並列集計を比べる。先行の文書教材で保存のまとまりも試す。 |
| 8 | CS Core | CRUD のみによるアプリケーションの支援 | 検証済み | `valley-document-model` で控え番号をキーに、作成、読取り、更新、削除と、存在しない番号を探す操作を試す。 |
| 9 | CS Core | 分散データベースとクラウド | 検証済み | 同種・異種接続で二村の合計を試し、分散配置、クラウドの運用分担、待機系と別の保存からの復元を区別する。 |
| 10 | CS Core | 構造化・半構造化・非構造化データ | 検証済み | `valley-document-model` で固定表、JSON の入れ子、自由な文章の形と、束数を読む方法を比べる。 |
| 11 | CS Core | 宣言的問い合わせ言語の利用 | 検証済み | 依頼 `valley-query-cards` で、読み取り手順を指定せず、ほしい列と条件を SQL の札で指定する。 |
| 12 | KA Core | 構造化データやストリームを支えるシステム | 検証済み | 表の型・一意性、発生と処理の時刻窓、進捗時刻での遅延処理、入力位置と状態を戻す再開や出力の重複を試す。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | DB システムの利点を４つ以上挙げる | ゲーム内の代替評価を検証済み | 四つの試験で役に立つデータベースの仕組みを選択し、一意性、閲覧権限、原子性、並行実行の結果を確かめる |
| 2 | CS Core | 関係 DB システムの構成要素を列挙 | ゲーム内の代替評価を検証済み | 構成要素と役割の組を選ぶ。自由な列挙と製品ごとの違いは評価外。[検証記録](valley-database-pipeline-audit.md) |
| 3 | CS Core | 構成要素による問い合わせ処理を追う | ゲーム内の代替評価を検証済み | 処理の札を並べ、無効な列の停止と、書き換え・計画・実行・返却の試行を確認する。[検証記録](valley-database-pipeline-audit.md) |
| 4 | CS Core | データ独立性の価値を論じる | ゲーム内の代替評価を検証済み | 物理の読み方と論理表を個別に変え、既存の問い合わせが使える条件を選ぶ。自由な説明は評価外。[検証記録](valley-database-pipeline-audit.md) |
| 5 | CS Core | 選択・射影・結合を含む SQL を作る | ゲーム内の代替評価を検証済み | `valley-query-cards` で４つの句を順に置き、村名と10束以上の配達数量を取り出す。構文の自由記述は評価外。 |
| 6 | CS Core | 正しい取引管理の４性質を列挙 | ゲーム内の代替評価を検証済み | 依頼 `valley-transaction-rules` と1225で四つの性質を違反例と対策に対応づける。自由な列挙は評価外。 |
| 7 | CS Core | 繰返しデータを排除する利点を説明 | ゲーム内の代替評価を検証済み | `valley-ledger-normalization` で更新・挿入・削除の異常を識別し、分解後と比べる。自由な説明は評価外。 |
| 8 | CS Core | MapReduce の並列処理を概説 | ゲーム内の代替評価を検証済み | `valley-map-reduce` で分割、Map、Shuffle、Reduce と手元での部分集計を操作する。自由な概説は評価外。 |
| 9 | CS Core | 構造化と半構造・非構造データの違いを評価 | ゲーム内の代替評価を検証済み | `valley-document-model` で三つの形式の違いと、同じように集計できるかを判定する。自由な説明は評価外。 |

依頼89の各検索経路の結果、依頼123のビュー対応、35の中断時の模型はそれぞれ個別テストで検査される。これらは固定例の検証であり、原典全体の網羅性、大学水準の深さ、実システムの安全性を示さない。各前提は[データベース基礎の記録](dm-core.md)を参照。

依頼189の配達表は固定列、配達札は記録ごとに異なる名前付き項目、日誌は自由な文章として扱う。いずれも２件の薬草の配達から５束を読み取る例。半構造化データの項目の違いについて [Google Cloud のデータモデリング](https://cloud.google.com/blog/topics/developers-practitioners/definitive-guide-databases-google-cloud-part-1-data-modeling-basics) を参照。形式だけで検索やスキーマ検査の可否は決まらない。実際の抽出・集計システムの評価ではない。

依頼520の CRUD は、１個の記録の作成、取得、３個への更新、削除、削除後の取得を固定順序で操作する模型。記録がないことと０個の記録を区別する。[MongoDB の CRUD 操作](https://www.mongodb.com/docs/manual/crud/)を参照。API の GET・PUT 試験とは別の模型で、一般の HTTP 方式の対応や実データベースの操作を評価するものではない。

依頼1225は [IBM の ACID](https://www.ibm.com/docs/en/cics-tx/11.1.0?topic=processing-acid-properties-transactions) と [PostgreSQL の分離水準](https://www.postgresql.org/docs/current/transaction-iso.html)を参照。固定した４場面で性質と結果を選び、対策なし・ありを比較する。`tests/acid-workshop.test.js` は８条件の結果、誤答、保存・達成を検査。`python scripts/check-acid-workshop.py` は SQLite のロールバック、制約、古い読取り後の書込み拒否・再試行と再接続後の値を照合する。再接続は電源断の耐久性を証明しない。配信用ビルドをブラウザーで操作し、誤答・再開・８条件・達成を390px幅、横幅と最初のキーボード操作を320・1280px幅で確認。学習成果の完了は４性質の選択による識別の代替体験に限り、自由な列挙や実 DB の保証を示さない。

依頼1226は [Apache Flink の時刻](https://nightlies.apache.org/flink/flink-docs-release-2.1/docs/concepts/time/)と[時間窓](https://nightlies.apache.org/flink/flink-docs-release-2.1/docs/dev/datastream/operators/windows/)を参考に、４報告の発生・処理時刻と半開区間の窓を比較する。受信済み全件を数え直す固定模型であり、ウォーターマーク、保持期限、障害・重複処理や Flink の動作全体は再現しない。６条件・誤答・再開・振り返りを検査し、配信用ビルドで達成と320・390・1280pxの表示、キーボード操作を確認した。

依頼1227は [Cornell の正規化と異常](https://cvw.cac.cornell.edu/RelationalDBs/design-create/database_normalization) と [PostgreSQL の外部キー](https://www.postgresql.org/docs/current/ddl-constraints.html) を参考に、１枚の登録台帳と講座・登録に分けた台帳の６条件を比べる。講座番号が名前を決め、登録者は必須、登録は既存の講座を参照するという固定条件。`tests/ledger-anomalies.test.js` と `python scripts/check-ledger-anomalies.py` で異常・結合・参照制約を照合。配信用ビルドで誤答・再開・６条件・振り返りと320・390・1280px幅、キーボード操作を確認。一般の分解の無損失性や自由な設計・説明は未評価。

依頼 `valley-query-cards` の操作、SQLite 照合、評価の限界は[問い合わせの札を組み立てる](valley-query-cards-audit.md)を参照。

依頼 `valley-transaction-rules` の操作、照合、評価の限界は[二つの窓口で薬草台帳を守る](valley-transaction-rules-audit.md)を参照。

依頼 `valley-ledger-normalization` の操作と評価の限界は[配達台帳を元に戻せる形に分ける](valley-ledger-normalization-audit.md)を参照。

依頼 `valley-document-model` の操作、外部実装との照合、評価の限界は[村の配達の控えをしまう場所を決める](valley-document-model-audit.md)を参照。

依頼 `valley-map-reduce` の操作、SQLite 照合、評価の限界は[いくつもの配達台帳を分担して集計する](valley-map-reduce-audit.md)を参照。

依頼 `valley-ledger-benefits` の操作、検証、評価の範囲は[二つの窓口で使う台帳の条件を整える](valley-ledger-benefits-audit.md)を参照。

依頼 `valley-cloud-ledgers` の操作、検証、評価の範囲は[村の台帳をつなぎ、止まったときに備える](valley-cloud-ledgers-audit.md)を参照。

依頼 `valley-stream-ledger` の操作、検証、評価の範囲は[遅れて届く報告を台帳に入れる](valley-stream-ledger-audit.md)を参照。
