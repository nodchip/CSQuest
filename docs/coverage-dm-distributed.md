# DM-Distributed：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.122。全て Non-core。[追跡方法](coverage-status.md)に従い、親項目がある場合は子を追跡し重複計上しない。原典に独立した例示学習成果はない。未照合は未実装の証拠ではない。固定模型は実際の分散システムの保証を評価しない。

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---| --- |---|---|---|
| 1a | Non-core | 分散 DBMS のデータ保存 | 検証済み | 四つの鍵の配置と、範囲・同値で必要な棚を比べる。別の記録の分割と同じ記録の複製を区別する。 |
| 1b | Non-core | 分散問い合わせ処理 | 検証済み | 二村の注文で全行転送と絞込みを実行し、結果が変わらず、転送量の優劣が疎・密で逆になると判定する。 |
| 1c | Non-core | 分散トランザクション | 検証済み | 調整役が準備後に停止した取引と、拒否があった取引を操作し、準備・待ち・決定・通知を区別する。 |
| 1d | Non-core | 同種・異種の解決策 | 検証済み | 同種の直接接続と異種での接続失敗・仲介での読取りを使い分け、遠隔停止と区別する。 |
| 1e | Non-core | クライアント・サーバー型分散 DB | 検証済み | 旅人・西・東のやり取りの順を組み立て、西がサーバーと遠隔へのクライアントを兼ねる場合を追う。 |
| 2a | Non-core | 共有メモリ・共有ディスク・共有なし | 検証済み | `valley-parallel-queries` で共有メモリ・共有ディスク・共有なしの資源と通信の違いを調べ、メモリを分けたまま保存先を共有する構成を選ぶ。 |
| 2b | Non-core | 速度向上・規模拡大と MapReduce | 検証済み | `valley-map-reduce` で同じ量を早く集計する場合と、量と係を増やして同じ時間で処理する場合を比べる。キーの偏りも確認する。 |
| 2c | Non-core | 複製と弱い整合性 | 検証済み | 配送前に古い値、配送後に新しい値を確認し、読み書きの集合の重なりと最終的な収束の条件を比べる。 |

依頼293・294の前提と参考は [DM-Distributed](dm-distributed.md)、190・191・193は [DM-NoSQL](dm-nosql.md) を参照。`tests/two-phase-commit.test.js`、`tests/distributed-join.test.js`、`tests/replica-lag.test.js`、`tests/shard-routing.test.js`、`tests/quorum.test.js` は各固定模型を検査する。

依頼1122は [Oracle の並列構成](https://docs.oracle.com/cd/A57673_01/DOC/server/doc/SPS73/chap3.htm) と [DeWitt・Gray の論文](https://people.csail.mit.edu/tdanford/6830papers/dewitt-gray-parallel-databases.pdf) を参考に、共有メモリ、共有ディスク、共有なしの２書記の固定模型を比較する。「直接」は他の書記への依頼を介さない意味で、共有棚への物理的な接続方式や距離は限定しない。配置・競合・キャッシュ整合性や故障時の可用性、実機の性能は判定しない。`tests/parallel-db-architecture.test.js` は６条件・保存と達成を検査する。

依頼1123は [Oracle の分散データベース](https://docs.oracle.com/en/database/oracle/oracle-database/12.2/admin/distributed-database-concepts.html) と[異種接続](https://docs.oracle.com/en/database/oracle/oracle-database/19/heter/address-synchronous-information-integration.html)を参考に、依頼人・受付・遠隔先を経由する２台帳の読取りを扱う。異種の仲介と遠隔停止を固定例で比較し、遠隔から値を得られなければ受付は合計を返さない。模型上の真値は学習者に示すが、受付には問い合わせ前の遠隔値がない。実製品の変換、同時更新、一貫性や実ネットワークは評価しない。`tests/federated-db.test.js` は成功・接続不一致・停止・途中復元を検査する。

遠征1124は1123の異種接続と294の疎な注文の分散結合を再利用し、接続、全行転送と番号による絞込み、結果の報告をつなぐ。２方式はともに３行を返し、番号１個とデータ１行を等しい費用とする仮定では転送数は６と４。`tests/distributed-data-journey.test.js` は誤った接続・選択からの修正、途中復元と結果を検査する。固定例であり、一般の通信量・実行時間、実 DB の接続や性能を示さない。データ管理の「二つの村の分散台帳」は、基礎から分割・複製・接続・結合と遠征をたどる任意の道であり、単位の全範囲を網羅するものではない。

依頼 `valley-map-reduce` の操作、SQLite 照合、評価の限界は[いくつもの配達台帳を分担して集計する](valley-map-reduce-audit.md)を参照。

依頼 `valley-parallel-queries` の操作、SQLite 照合、評価の限界は[台帳の調べものを二人で分ける](valley-parallel-queries-audit.md)を参照。

依頼 `valley-remote-queries` の操作、検証、評価の範囲は[離れた台帳を結んで注文を調べる](valley-remote-queries-audit.md)を参照。

依頼 `valley-agreed-ledgers` の操作、検証、評価の範囲は[二つの村で取引の決定をそろえる](valley-agreed-ledgers-audit.md)を参照。
