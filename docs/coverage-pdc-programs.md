# PDC-Programs：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.219–223。既存の調査と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。原典で子項目がある場合は子項目を数え、親を重複して数えない。KA Core の「１つ以上を選ぶ」構成も項目ごとに追跡する。固定模型は実プログラムの記述・実行能力を直接評価しない。

既存の調査：[pdc-programs.md](pdc-programs.md)。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | CS Core | 並列可能な作用と不可な作用 | 検証済み | 点検後の灯りと荷物の準備を独立に選び、両方を待つ積込みと出航連絡を区別する。 |
| 1b | CS Core | 順序と有向非巡回グラフ | 検証済み | 有向グラフの前提を読み、Kahn 法で可能な順番を選ぶ。循環を足すと当事者と後続の停止を分ける。 |
| 1c | CS Core | 独立性・可換性・前提 | 検証済み | 結果を共有しない二作業は順序を入れ替えられ、合流の前提は残る。港の小計も二つの順で試す。 |
| 1d | CS Core | 必要な順序を保証・不要な順序を緩和 | 検証済み | 荷札と点検の前提を分け、片方を待つ開始、両方を待つ出発、中止と成功の分岐を操作する。 |
| 2a | CS Core | 場所・装置・外部主体 | 検証済み | 人、外部装置、プログラム内の活動と場所ごとの仕事を分類する。 |
| 2b | CS Core | 少数の処理装置による並行動作 | 検証済み | 固定時間の4活動を台数1、2、4で比較し、装置の切替えと同時実行を区別する。 |
| 2c | CS Core | 場所と主体の識別 | 検証済み | 役割、移転した窓口、同一プロセス内の別スレッドと識別子の範囲を扱う。 |
| 2d | CS Core | 場所をまたぐ通信 | 検証済み | 別の工房への情報の受け渡し、返信なしの曖昧さ、同じIDで再確認する例。 |
| 3a | CS Core | 活動の設定・資源と通信の準備 | 検証済み | 二つの資源の要求を満たす配置、宛先の設定と活動開始を確かめる。 |
| 3b | CS Core | 手続きによる複数活動の開始 | 検証済み | 手続き開始時に別々の点検活動を開始する条件を選ぶ。 |
| 3c | CS Core | イベントに反応する活動の開始 | 検証済み | 要求の到着と空き枠に反応し、活動を生成する固定の流れ。 |
| 3d | CS Core | 他の完了に依存する活動 | 検証済み | 変換がそろうまでは集計を開始せず、両方の小計ができてから最終合計を求める。 |
| 3e | CS Core | 粒度と活動開始の費用 | 検証済み | 荷物12個を１・６・12個の束で扱い、２人の準備回数と完了時間を比べる。 |
| 4a | CS Core | 順序のない動作の非決定性 | 検証済み | 二人の読み・加算・書戻しの順を変え、同じ二つの更新の結果が１または２になることを試す。 |
| 4b | CS Core | 一貫性・安全性・原子性 | 検証済み | 東西の確定値の合計を維持し、更新途中の状態を公開しない取引を選ぶ。 |
| 4c | CS Core | 障害耐性 | 検証済み | 未確定状態と確定した状態を、接続の停止と再開後の値によって比較する。 |
| 4d | CS Core | 設計のトレードオフ | 検証済み | 共有更新の回数、途中の最新性、再送と重複記録の扱いを比較する。 |
| 5a | KA Core | 命令・データ並列 | 検証済み | 複数の値への同一処理と独立した命令の重なりを区別する。 |
| 5b | KA Core | SIMD・異種データ並列 | 検証済み | 複数要素の処理と、GPUの組ごとの集約をCPUで最終集約する固定例。 |
| 5c | KA Core | マルチコア・タスク・アクター | 検証済み | 独立した受け箱、私有状態、活動間の未確定な順序と複数コアを区別する。 |
| 5d | KA Core | クラスタ・クラウド・伸縮 | 検証済み | 複数装置上の配置、行列指標による固定の水平伸縮、準備時間・安定化・容量を扱う。 |
| 5e | KA Core | ネットワーク分散システム | 検証済み | ローカルHTTPで別の通信役へ同一IDの依頼を二度送り、1回の計算と同じ応答を確認。 |
| 5f | KA Core | 量子・分子などの新技術 | 検証済み | 色札の候補の選別、量子ビットの干渉、必要な物や操作と読出しの費用を比べる。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 数値式の並列化を DAG で表す | ゲーム内の代替評価を検証済み | 数値式の４作業を直接の依存で結び、二つの加算を同時に始める依存図を作る。任意のグラフ作成は評価外。 |
| 2 | CS Core | 一貫性・障害耐性と逐次実行の関係 | ゲーム内の代替評価を検証済み | 逐次実行で消える活動間の競合と、実装装置の停止・記録の回復を区別する。 |
| 3 | KA Core | イベントを効率的に数える関数を書く | ゲーム内の代替評価を検証済み | 毎回の原子的な更新と局所集約を選択し、更新回数と結果を確認する。コードの記述は評価外。 |
| 4 | KA Core | 複数方式で filter/map/reduce を書く | ゲーム内の代替評価を検証済み | 逐次と並列の各段階を選んで同じ結果を照合する。自由な記述は評価外。 |
| 5 | KA Core | 要求ごとに活動を作るサービスを書く | ゲーム内の代替評価を検証済み | 案内ページへの要求、待ち列、活動の生成、ID付きの処理結果の配分を固定例から選ぶ。実物のサービス作成は評価外。 |

`tests/parallel-dag.test.js`、`tests/task-grain.test.js`、`tests/event-workers.test.js`、`tests/parallel-energy.test.js` は固定模型の一部を検査する。前提・出典は既存の調査を参照。未照合は未実装の証拠ではない。

依頼1043は [Rutgers の分散システムの説明](https://people.cs.rutgers.edu/pxk/classes/417/notes/engineering-distributed-systems.html)と [Brown の復旧の教材](https://cs.brown.edu/courses/csci1270/website_2021/project/recovery.html)を参考に、二人の逐次更新と揮発性記録の停止、更新の消失、非同期複製の古い読取りと同期後の主停止を操作する。原典は純粋な逐次プログラムで一貫性・耐障害性が生じない理由を挙げるが、ここでは複数主体の不一致を対象外にした抽象的逐次モデルと、故障し得る実装装置を明確に区別する。`tests/order-fault-journey.test.js` は更新順序、停止と揮発性の喪失、同期前後の複製、保存と達成を検査する。一般の一貫性、永続性、合意、自動復旧や自由な説明は評価しない。

依頼1116は [Kubernetes の資源要求と配置](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) と [望む状態の管理](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) を参考に、１種類の資源と２活動の固定模型で、手動準備と管理役による準備、資源不足と再調整、通信・集約・返却を比較する。実際の Kubernetes の内部動作やネットワーク、配置制約、障害、自動復旧は再現・評価しない。`tests/provisioning-activities.test.js` は不足・準備・復元・達成を検査する。

依頼1120は [Kubernetes の水平オートスケーリング](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)を参考に、６刻みの到着に対して固定２人と手動で増減する人数を比べる独自の模型である。変更は次の刻みから反映され、１人１刻みを資源１とする。実際の HPA の測定・制御、起動時間、個別の待ち時間・料金・障害やクラスタ自体の伸縮は再現しない。`tests/elastic-workshop.test.js` は到着・処理・残数、資源、１刻みの遅れ、復元と達成を検査する。

依頼1121は [Linux の CPU ごとの計数と集約](https://docs.kernel.org/6.2/core-api/this_cpu_ops.html)を参考に、２塔への６件を毎回共通帳面で数える方式と、小計を共通帳面へ後からまとめる方式を比較する独自模型。更新回数と集約前に共通帳面のみを読む場合の遅れを示す。実 CPU の実装、同時更新、性能、障害、実コードは評価せず、CPU ごとの値を直接読む方法を排除しない。`tests/event-batch-count.test.js` は２方式・途中と最後の読取り・更新回数・復元を検査する。

依頼 `harbor-dependencies` の操作、検証、評価の範囲は[港と谷の並列作業の検証](pdc-parallel-foundations-audit.md)を参照。

依頼 `harbor-work-span` の操作、検証、評価の範囲は[港の灯りの計算を二人で分ける](harbor-work-span-audit.md)を参照。

操作、検証、評価の範囲は[必要な仕事だけを待って出発できました](workshop-load-the-cart-before-everyone-has-finished-audit.md)を参照。

操作、検証、評価の範囲は[荷物を担当する係に知らせを届けられました](workshop-find-which-worker-and-address-to-use-audit.md)を参照。

操作、検証、評価の範囲は[二つの台で四つの仕事を進められました](workshop-share-four-jobs-between-two-benches-audit.md)を参照。

操作、検証、評価の範囲は[離れた工房に荷の数を確かめられました](workshop-send-the-count-to-another-workshop-audit.md)を参照。

操作、検証、評価の範囲は[仕事を始める場所と人数を決められました](workshop-prepare-the-benches-before-calling-more-workers-audit.md)を参照。

操作、検証、評価の範囲は[依頼ごとの仕事を始めて返事ができました](workshop-start-the-right-work-when-a-request-arrives-audit.md)を参照。

操作、検証、評価の範囲は[二つの帳面の在庫を正しく引き継げました](workshop-keep-both-ledgers-correct-when-a-room-closes-audit.md)を参照。

操作、検証、評価の範囲は[二つの塔の知らせを効率よく数えられました](workshop-count-many-signals-with-fewer-shared-updates-audit.md)を参照。

操作、検証、評価の範囲は[並行に処理した札の合計を確かめられました](workshop-let-many-calculators-filter-and-sum-the-tags-audit.md)を参照。

操作、検証、評価の範囲は[東西の集計係が別々に伝言を扱えました](workshop-give-each-tally-keeper-a-mailbox-audit.md)を参照。

操作、検証、評価の範囲は[二つの新しい計算方法の違いを伝えられました](workshop-compare-the-workshops-two-new-computing-models-audit.md)を参照。
