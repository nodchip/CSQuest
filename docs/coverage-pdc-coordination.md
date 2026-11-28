# PDC-Coordination：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.222–223。既存の調査と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。原典で子項目がある場合は親子の重複を考慮する。KA Core の「１つ以上を選ぶ」構成も項目ごとに追跡する。固定模型は実プログラムの記述・実行能力を直接評価しない。

既存の調査：[pdc-coordination.md](pdc-coordination.md)。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 作業間の依存関係 | 部分 | 16・30・90で排他、循環、作業完了を比較。一般の依存関係は未評価。 |
| 1a | CS Core | 依存により競合回避・終了を保証 | 検証済み | 鍵を手にしてから共有札を読む順を試す。別の課題ではすべての完了がそろってから終了する。 |
| 1b | CS Core | 依存循環の回避・単調条件・不要な依存の除去 | 検証済み | 循環が残す待ちを試し、完了の条件は一度そろうと保たれることを確かめ、余分な待ちを外す。 |
| 2 | CS Core | 制御構造と設計パターン | 部分 | 90・178・629で完了待ち、キュー、条件確認を操作。一般の制御や実装は未評価。 |
| 2a | CS Core | 完了に基づくバリア・join・終了制御 | 検証済み | 三つの終了時刻、途中停止と片づけ、中間のバリアと最終の終了制御を区別する。 |
| 2b | CS Core | キュー・生産者消費者 | 検証済み | 空き枠に追加する生産者と、列に札があることを確かめる消費者の固定例。 |
| 2c | CS Core | 条件に基づく再試行・待機・通知等 | 検証済み | 再試行の間隔1・2・4、通知後の確認、許可された手伝い、依頼の期限を識別する。 |
| 2d | CS Core | 反応型の継続処理 | 検証済み | 点検の完了通知を購読し、点検結果がそろってから別の活動を開始する。 |
| 3 | CS Core | 原子性 | 部分 | 16・567・631で排他や鍵の取得を操作。実装や一般の進行保証は未評価。 |
| 3a | CS Core | 原子的命令と局所順序 | 検証済み | 原子的な比較交換の成功・失敗・再試行と、複数の更新を公開する際の順序を比較する。 |
| 3b | CS Core | ロック・排他・粒度 | 検証済み | 共通鍵と棚別の鍵、排他、複数棚へまたがる更新の範囲を選ぶ。 |
| 3c | CS Core | 実言語のロックと競合のない進行 | 検証済み | C++ロックガードによる授受、例外時の解放、範囲を外した処理と再検査を扱う。 |
| 3d | CS Core | デッドロックの回避 | 検証済み | 共通順、組の管理、取得失敗時の返却、時刻をずらす再試行を比較する。 |
| 3e | CS Core | ロック忘れ等の誤り | 検証済み | 鍵の取得・返却を忘れないこと、未知の操作を鍵の外で行うことを操作。 |
| 3f | CS Core | 複製・読取専用・所有権・非ブロッキング | 検証済み | 不変の写し、所有、比較交換による進行、参照の寿命を区別する。 |
| 4 | KA Core | 同期の性質と拡張から１つ以上を選ぶ | 部分 | 177・630・814などで固定例を比較。全手法の一般的な実装や進行保証は未評価。 |
| 4a | KA Core | 進行特性・公平性・優先度 | 検証済み | 全体と個別の進行、有限の手順、公平さ、優先と正しさを区別する。 |
| 4b | KA Core | 競合・粒度・スケーリングの性能 | 検証済み | 長い仕事を待つ短い仕事、完了時刻5対4と、多数の活動で生じる競合と制約を比較する。 |
| 4c | KA Core | 非ブロッキング構造・アルゴリズム | 検証済み | 整数CASを使う構成と、参照の原子的な切替えがロックフリーかを別に考える。 |
| 4d | KA Core | 所有権と資源制御 | 検証済み | 一つの資源の所有移転、借用、処理失敗時の返却を固定場面で扱う。 |
| 4e | KA Core | ロックの変種・再入・スピンと待機 | 検証済み | 読書きロック、シーケンスロックとRCU、再入、番号札、スピン・休止を使う状況を比較する。 |
| 4f | KA Core | 楽観的・保守的な取引制御 | 検証済み | 版を確かめて確定する方式、予約してから値を読む方式、やり直しと待機を比較する。 |
| 4g | KA Core | 分散ロックと信頼性 | 検証済み | 期限付きロックの更新、古い取得番号の検査、連絡不能時に更新を確定しない条件を扱う。 |
| 4h | KA Core | 時計・カウンター・future 等によるバリアの代替 | 検証済み | 必要な結果だけを待つfuture、再送を除いて数える集約、伝言の論理時計を比較する。 |
| 4i | KA Core | 投機・選択・取消しと観測・安全性 | 検証済み | 候補の同時試行・選択・協調的な中止・片づけと外に残る操作を比較する。 |
| 4j | KA Core | セマフォと条件変数による資源制御 | 検証済み | 二つの許可の取得・返却、条件変数の通知と述語の確認を区別する。 |
| 4k | KA Core | 予定・並列ループ・パイプライン・入れ子並列 | 検証済み | 工程の重なり、初回完了・定常間隔・総時刻、まとめ役、入れ子で子の枠を塞ぐ場合を扱う。 |
| 4l | KA Core | 例外・故障・検出・耐障害性 | 検証済み | タスク内の例外とグループ終了、後片づけ、期限を超えた場合に遅延との区別を選ぶ。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 与えられたプログラムの競合を回避・修復 | ゲーム内の代替評価を検証済み | 同じ鍵で読みと書戻しの全体を守り、二人がどちらから始めても更新を失わない順序を選ぶ。実コードの修復は評価外。 |
| 2 | CS Core | 並行作業の完了後に正しく終了 | ゲーム内の代替評価を検証済み | 各作業の完了と片づけを待ち、失敗と残る活動を区別して閉じる操作を選ぶ。実コードは評価外。 |
| 3 | KA Core | イベントを効率的に数える関数を書く | ゲーム内の代替評価を検証済み | [工房の依頼の検証](workshop-count-many-signals-with-fewer-shared-updates-audit.md)。毎回の原子的な更新と局所集約を選択し、更新回数と結果を確認する。コードの記述は評価外。 |
| 4 | KA Core | 複数方式で filter/map/reduce を書く | ゲーム内の代替評価を検証済み | [工房の依頼の検証](workshop-let-many-calculators-filter-and-sum-the-tags-audit.md)。逐次と並列の各段階を選んで同じ結果を照合する。自由な記述は評価外。 |
| 5 | KA Core | 並列動作の完了後に次を実行 | ゲーム内の代替評価を検証済み | AとBの並行の点検を待ち、独立した配達の群を開始する。実コードは評価外。 |
| 6 | KA Core | 複数探索で解を得たら他を止める | ゲーム内の代替評価を検証済み | 結果を取得し残る2活動に中止を配り、片づけを待つ固定操作。プログラム作成は評価外。 |
| 7 | KA Core | 数値例外で他の作業を終了 | ゲーム内の代替評価を検証済み | 整数のゼロ除算を受け他の活動を中止し、片づけを待つ固定例を操作。コードの記述は評価外。 |
| 8 | KA Core | 複数主体の時刻合意と限界 | ゲーム内の代替評価を検証済み | 四つの時刻と三つの推定を操作し、行き帰りの非対称が同じ観測でも別の実値を生むことを判断する。実装と自由な議論は評価外。 |
| 9 | KA Core | 要求ごとにスレッド等を作るサービス | ゲーム内の代替評価を検証済み | [工房の依頼の検証](workshop-start-the-right-work-when-a-request-arrives-audit.md)。案内ページへの要求、待ち列、活動の生成、ID付きの処理結果の配分を固定例から選ぶ。実物のサービス作成は評価外。 |

`tests/barrier.test.js`、`tests/spinlock.test.js`、`tests/condition-recheck.test.js`、`tests/search-cancellation.test.js`、`tests/clock-sync.test.js` は固定模型の一部を検査する。前提・出典は既存の調査を参照。未照合は未実装の証拠ではない。

依頼814では鍵の保持中に他方が取得できない場面と、２人の比較交換で先行更新・比較失敗・再読取・再試行を比較する。原子的比較交換を仮定し、両者の有限な読取・交換順序を列挙して成功回数と値を検査した。実言語の実装、メモリ順序、ハードウェア、無限実行の公平性や性能を証明しない。参考：[MDN compareExchange](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Atomics/compareExchange)、[C++ 作業草案の進行](https://eel.is/c++draft/intro.progress)。

依頼1003は生の参照を見た後の回収、鍵で守る取得、一体的な取得が削除の前後となる４履歴を比較する。`tests/shared-ownership.test.js` は固定履歴・所有数・回収・再開を検査する。抽象的な一体取得の実装は指定せず、ロックフリー性を仮定しない。[C++ 作業草案](https://eel.is/c++draft/util.smartptr.atomic.shared)では atomic shared_ptr が常にロックフリーかは実装に依存する。一般の所有権・同時実行・実装の安全性は未評価。

依頼815は先頭 A→B のスタックで、一人が A と B を読み、別の人が A・B を取り A を戻す固定順序。先頭だけの比較では古い次 B への交換が成功し、取り出された B が再び先頭に現れる。先頭と更新番号を一体で比較し番号が繰り返さない模型では失敗し、読み直した現在の次へ交換する。札は解放せず、実際のメモリ再利用、番号の周回、複数語の原子性や一般の進行保証は評価しない。参考：[Michael and Scott: Nonblocking Algorithms](https://www.cs.rochester.edu/u/scott/papers/1998_JPDC_nonblocking.pdf)。

依頼816は１読者・１回収係の固定順序で、目印なしで回収された札の危険、先に目印を公表して再確認した後の回収延期、目印より先に回収された場合の再確認と破棄を比較する。札名は記号で実際のポインターではなく、逐次一貫した可視性・再利用なしの仮定を置く。実言語の寿命とメモリ順序、複数読者、ABA や一般の安全性・性能は未評価。参考：[Michael: Hazard Pointers](https://www.eecg.utoronto.ca/~amza/ece1747h/papers/hazard_pointers.pdf)。

依頼1296は同じ一読者・一回収係の模型で、各主体の操作順を学習者が選ぶ。目印なしの回収後の読み、目印による回収延期、回収後の公表と再確認失敗を比較する。`tests/hazard-scheduler.test.js` は到達可能な有限の安全モードの操作列を列挙し、回収後の読みが起こらないことを検査する。逐次一貫性と再利用なしを仮定した模型の検査であり、実装全般や実際のメモリ順序の証明ではない。

依頼817は受付が A に番号１、期限切れ後 B に番号２を発行し、保存先が番号を検査する・しない方針と２つの要求順を比較する。保存先は受付から発行を自動通知されず、受理済みの最大番号より小さい要求だけを拒否する模型。番号２を受理した後の１は拒否されるが、２が到着する前の１は期限切れでも受理され得る。単一保存先の原子的な検査と更新、重複せず増える番号を仮定し、認証・故障・実サービスや全般の排他保証は未評価。参考：[Martin Kleppmann: Distributed Locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)。

依頼818は在庫１・２束で A と B が同じ版を読み、順に各１束を注文する模型。版を確認しないと２注文が確定しても在庫の減少は１束分。版を確認する場合、B の古い確定を拒否し、読み直した在庫が１なら再試行、０なら不足とする。比較・在庫・注文結果の一体的な更新を仮定し、単一台帳と固定順序以外、実 DB、重複送信・性能は未評価。参考：[AWS: Optimistic locking](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/BestPractices_OptimisticLocking.html)。

依頼 `harbor-lock` の操作、検証、評価の範囲は[港と谷の並列作業の検証](pdc-parallel-foundations-audit.md)を参照。

依頼 `harbor-work-span` の操作、検証、評価の範囲は[港の灯りの計算を二人で分ける](harbor-work-span-audit.md)を参照。

操作、検証、評価の範囲は[三つの仕事が終わってから工房を閉じられました](workshop-close-only-after-the-last-bench-has-finished-audit.md)を参照。

操作、検証、評価の範囲は[工房の空きに合わせて、すべての依頼を受け渡せました](workshop-keep-the-incoming-work-within-two-open-slots-audit.md)を参照。

操作、検証、評価の範囲は[装置が使えるまで、期限を守って待てました](workshop-check-the-kiln-without-keeping-the-attendant-busy-audit.md)を参照。

操作、検証、評価の範囲は[点検がそろった知らせで、次の作業を始められました](workshop-let-checked-tags-start-the-next-work-audit.md)を参照。

操作、検証、評価の範囲は[二人の増分を落とさず数えられました](workshop-raise-the-shared-tally-only-if-the-old-value-matches-audit.md)を参照。

操作、検証、評価の範囲は[別々の棚の仕事を待たせずに進められました](workshop-give-independent-shelves-separate-keys-audit.md)を参照。

操作、検証、評価の範囲は[記録を守りながら、外の係に相談できました](workshop-return-the-key-before-asking-for-outside-help-audit.md)を参照。

操作、検証、評価の範囲は[二つの鍵を使う仕事を安全に始められました](workshop-agree-how-to-take-both-keys-before-starting-audit.md)を参照。

操作、検証、評価の範囲は[読む人の版を残しながら、新しい記録を公開できました](workshop-publish-a-new-record-without-changing-the-copy-being-read-audit.md)を参照。

操作、検証、評価の範囲は[仕事全体と一人ずつの進み方を見分けられました](workshop-see-who-can-finish-while-the-shared-work-progresses-audit.md)を参照。

操作、検証、評価の範囲は[一つの計測器を次の係に安全に引き継げました](workshop-pass-the-instrument-to-one-responsible-workbench-audit.md)を参照。

操作、検証、評価の範囲は[帳面の読み手と書き手を無理なく受け入れられました](workshop-choose-who-may-read-and-who-must-wait-to-write-audit.md)を参照。

操作、検証、評価の範囲は[帳面が混み合う時の取引方法を選べました](workshop-choose-how-to-reserve-or-check-a-ledger-update-audit.md)を参照。

操作、検証、評価の範囲は[古くなった鍵の要求から、今の帳面を守れました](workshop-check-that-a-borrowed-key-still-belongs-to-its-holder-audit.md)を参照。

操作、検証、評価の範囲は[必要な結果だけをそろえて、次の仕事に進めました](workshop-start-the-next-job-with-its-own-results-and-order-audit.md)を参照。

操作、検証、評価の範囲は[離れた時計を合わせる見積もりができました](workshop-agree-on-a-clock-reading-and-check-the-delays-audit.md)を参照。

操作、検証、評価の範囲は[部品が見つかり、残る探索を安全に終えられました](workshop-stop-the-other-searches-after-finding-the-right-part-audit.md)を参照。

操作、検証、評価の範囲は[四組の部品を流れるように仕上げられました](workshop-move-four-lanterns-through-three-workbenches-audit.md)を参照。

操作、検証、評価の範囲は[計算の失敗を伝え、残る作業を安全に終えられました](workshop-end-the-other-calculations-after-a-number-error-audit.md)を参照。
