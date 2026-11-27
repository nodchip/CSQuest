# DM-Internals：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.119–120。[追跡方法](coverage-status.md)に従う。原典の４は復旧管理そのものとバッファ管理との関係を区別して追跡し、ほかの親項目は子を追跡する。未照合は未実装の証拠ではない。固定模型は実 DBMS の実装・運用を評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | DB のバッファ管理 | 検証済み | `valley-ledger-pages` で使用者数、汚れた頁の書戻し、交換可能な頁の LRU、同じ頁の再利用を扱う。 |
| 2a | KA Core | 分離水準 | 検証済み | `valley-transaction-rules` で標準と PostgreSQL の水準、未確定読取り、反復不能読取り、ファントム、直列化異常を固定例で比較する。 |
| 2b | KA Core | ACID | 検証済み | `valley-transaction-rules` と依頼1225で各性質の例を対策あり・なしで比較する。 |
| 2c | KA Core | 直列化可能性 | 検証済み | `valley-lock-orders` で競合の矢印と対応する直列順を調べ、ビュー等価の例を比べる。 |
| 2d | KA Core | 分散トランザクション | 検証済み | 二か所の準備、確定と取消し、調整役の停止中の待機、決めた確定の配送を比較する。二相コミットの固定例で、任意の障害や実装は評価対象外。 |
| 3a | KA Core | 二相ロック | 検証済み | `valley-lock-orders` でロックの取得・解放、書込み鍵を取消しまで持つ場合と先に解放する場合を比較する。 |
| 3b | KA Core | デッドロック対策 | 検証済み | `valley-lock-orders` で待ちグラフの循環を検知して取引を取り消す。鍵の順を統一する予防策も試す。 |
| 3c | KA Core | クォーラムによる整合性 | 検証済み | 三つの複製で書込みと読取りの集合の重なり、応答が不足する分断時の保留を試す。一度の更新の固定例で、並行する書込みや版の決定は評価対象外。 |
| 4-本体 | KA Core | 復旧管理の概要 | 検証済み | 部分書出しと確定の有無を変え、UNDO、REDO、独立した控えの役割を比較する。 |
| 4a | KA Core | 復旧とバッファ管理の関係 | 検証済み | STEAL と FORCE の組を変えて必要になる処理を比較する。 |
| 5a | Non-core | 楽観的並行性制御 | 検証済み | 版を見ない失われた更新と、検証で中止して読み直す在庫2と在庫1を比べる。 |
| 5b | Non-core | タイムスタンプによる制御 | 検証済み | 最後の書込み、最大の読取りの札から基本時刻順序法の判定を比べる。 |
| 6a | Non-core | 先行ログ | 検証済み | 頁のログを先に耐久化する制約と確定ログの耐久化を区別する。 |
| 6b | Non-core | ARIES | 検証済み | 二取引・二頁について頁の LSN、分析と REDO、未確定の UNDO と補償ログ再適用、次に戻す位置を調べる。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | DBMS のバッファプール管理を説明 | ゲーム内の代替評価を検証済み | `valley-ledger-pages` で変更を失わずに枠を空ける順と、使用中の頁を避けた交換を選ぶ。自由な説明は評価外。 |
| 2 | KA Core | トランザクションの４性質を説明 | ゲーム内の代替評価を検証済み | 違反時の動作と対策を対応づける。原理の自由な説明と実 DB の実装は評価外。 |
| 3 | KA Core | 直列化可能性の原理を概説 | ゲーム内の代替評価を検証済み | `valley-lock-orders` で競合の向き、循環、直列順、ビュー等価を固定例から判定する。原理の自由な概説は評価外。 |

依頼35・38・39・136の前提は [DM-Internals](dm-internals.md)、193・293は [DM-NoSQL](dm-nosql.md)・[DM-Distributed](dm-distributed.md) を参照。`tests/serial.test.js`、`tests/wal-recovery.test.js`、`tests/quorum.test.js`、`tests/two-phase-commit.test.js` は固定模型を検査する。

依頼1034は [CMU の基本的な時刻順序制御](https://15445.courses.cs.cmu.edu/fall2022/notes/17-timestampordering.pdf)を参考に、１項目・時刻10と20の４場面で読取り札と書込み札を更新し、順序違反では依頼を中止する。拒否された操作は札と値を変えない。確定、巻戻し、再開、連鎖中止や複数項目、実 DBMS の安全性と性能は扱わない。`tests/timestamp-order.test.js` は両札と時刻の判定の組合せ、４履歴、保存と達成を検査する。

依頼1167は [CMU の ARIES 講義](https://15445.courses.cs.cmu.edu/fall2019/notes/21-recovery.pdf)を参考に、耐久化済みログと２頁の固定例で分析・履歴の再現・未確定取引の取消し、CLR の耐久化と復旧中の再障害を扱う。再障害では復旧中の頁が未書出し、CLR は耐久化済みと仮定する。`tests/aries-recovery.test.js` は全段階、頁 LSN とログ、再障害、復元・達成を検査。一般の DBMS の完全な ARIES 実装・頁の部分書込み等は未評価。

依頼 `valley-transaction-rules` の操作、照合、評価の限界は[二つの窓口で薬草台帳を守る](valley-transaction-rules-audit.md)を参照。

依頼 `valley-lock-orders` の操作と評価の限界は[台帳を使う順と鍵の渡し方を決める](valley-lock-orders-audit.md)を参照。

依頼 `valley-ledger-pages` の操作と評価の限界は[配達札のページを詰めて読み直す](valley-ledger-pages-audit.md)を参照。

依頼 `valley-before-page` の操作、検証、評価の範囲は[頁より先に変更を控える](valley-before-page-audit.md)を参照。

依頼 `valley-recovery-twice` の操作、検証、評価の範囲は[復旧の途中で止まった台帳を戻す](valley-recovery-twice-audit.md)を参照。

依頼 `valley-transaction-stamps` の操作、検証、評価の範囲は[二人の注文を台帳で調停する](valley-transaction-stamps-audit.md)を参照。

依頼 `valley-agreed-ledgers` の操作、検証、評価の範囲は[二つの村で取引の決定をそろえる](valley-agreed-ledgers-audit.md)を参照。

依頼 `valley-partitioned-storage` の操作、検証、評価の範囲は[台帳を分け、連絡が途切れた時の返事を決める](valley-partitioned-storage-audit.md)を参照。
