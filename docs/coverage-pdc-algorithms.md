# PDC-Algorithms：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.225–227。[追跡方法](coverage-status.md)に従う。KA Core の３は列挙された応用領域から１つ以上を選ぶ構成だが、各選択肢を追跡する。下記の固定模型は、実プログラムの作成・実行能力を直接評価しない。実験の前提と検証の詳細は [既存記録](pdc-algorithms.md) にある。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1a | CS Core | データ並列と map/reduce | 検証済み | ０や同じ値の別札も別々に変換し、二つの部分和をどちらからでも計算して合流する。実装は評価外。 |
| 1b | CS Core | チャネル・ソケット・RPC の送受信 | 検証済み | 手続きによる送付、到着に反応する受け取りと活動、依頼と結果のIDを比較。 |
| 1c | CS Core | ロック・バリア等による競合防止と進行 | 検証済み | 共有の値を読む段階と書く段階、二回のバリア、更新の重なりを扱う。 |
| 2 | CS Core | 実行主体・通信・用途・目的の領域別比較 | 検証済み | 六方式の実行主体・データと接続・待機条件を比較し、同じデータに計算する用途を選ぶ。 |
| 3a | KA Core | 線形代数・数値精度と応用 | 検証済み | 行列積で独立する出力欄、浮動小数点の加算順と精度、並列の検算を比較する。 |
| 3b | KA Core | データ処理・整列・探索・並行データ構造 | 検証済み | 範囲を並行に整列・統合し、同値の扱い、整列済み版からの検索と公開を比べる。 |
| 3c | KA Core | グラフ・探索・組合せ | 検証済み | 辺を分ける幅優先探索、距離ごとの合流、重複を除く訪問と、異なる辺の重みを区別する。 |
| 3d | KA Core | モデル化・シミュレーション | 検証済み | 温度の有限差分の固定模型を分け、境界交換と刻みごとの更新を選び逐次と照合する。 |
| 3e | KA Core | 計算論理 | 検証済み | 三条件のSATをAの真偽で二枝に分け、証拠の全条件、失敗の全枝、共有の値を検査する。 |
| 3f | KA Core | グラフィックス・計算幾何 | 検証済み | 物体の座標への移動、球との交差と接線、光ごとのGPU並列を操作する。 |
| 3g | KA Core | 資源の割当・回収・配置・スケジュール | 検証済み | 固定割当てと未着手の仕事の横取りを比較。使用状況・優先期限・移動・資源返却を選ぶ。 |
| 3h | KA Core | サービスの実装 | 検証済み | 取引で守る在庫と依頼ID、重複と内容違い、値や順を守る別用途を比較する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 既知アルゴリズムによる並列・分散部品の実装 | ゲーム内の代替評価を検証済み | 並行累積和を間隔1と2で計算し、参照と更新の順を部品として選ぶ。実コードの作成は評価外。 |
| 2 | CS Core | 配列の平均などを求めるデータ並列プログラム | ゲーム内の代替評価を検証済み | 頁を重複なく分け、担当ごとの合計と件数から平均を求める作業を組み立てる。自由なコードは評価外。 |
| 3 | CS Core | 生産者・消費者の平均と小さい値・多倍長値の速度比較 | ゲーム内の代替評価を検証済み | 値の生成・合計・件数と終了を扱い、同じ入力の小さい整数と多倍長整数を逐次と2Workerで比較。実コードは評価外。 |
| 4 | CS Core | イベントから新しい活動を起動 | ゲーム内の代替評価を検証済み | 受信処理を登録し、届いたことをきっかけに別の活動を作り、正しい相手に返す。実コード追加は評価外。 |
| 5 | CS Core | 並列化・分散化による逐次部品の性能改善 | ゲーム内の代替評価を検証済み | 同じ配列で部分整列を分け、統合を含む時間を比較。入力規模による利点を選択。実装は評価外。 |
| 6 | CS Core | 与件に対する設計の選択 | ゲーム内の代替評価を検証済み | 記録の持ち出し禁止、同じ多数の計算、遠隔接続の制約から配置を選ぶ。自由な設計は評価外。 |
| 7 | KA Core | 応用領域の部品を設計・実装・分析・評価 | ゲーム内の代替評価を検証済み | 温度を模擬する部品で境界交換、同じ刻みの入力、逐次結果での評価を選ぶ。自由な設計・実装は評価外。 |
| 8 | KA Core | 既存または他者の実装を批評 | ゲーム内の代替評価を検証済み | 実際に測ったGPU実装の読み込み順、同じ出力、測定の範囲を照合し、改善案と追加検証を選ぶ。自由な批評は評価外。 |
| 9 | KA Core | 複数実装の性能・エネルギー効率を比較 | ゲーム内の代替評価を検証済み | 同じGPUと実行内容で、連続読取りと飛び飛びの実行時間・時間当たり平均電力・回数から参考のエネルギーを比べる。 |

関連する検査には `tests/parallel-scan.test.js`、`tests/pipeline-average.test.js`、`tests/parallel-matrix.test.js`、`tests/parallel-bfs-lab.test.js`、`tests/parallel-sat.test.js`、`tests/parallel-rays.test.js` がある。テストはそれぞれの模型の範囲を対象とし、原典の全分野の達成を保証しない。

依頼974は [CMU の両端キューと仕事の横取り](https://www.cs.cmu.edu/afs/cs/academic/class/15418-s19/www/lectures/06_progperf1.pdf)を参考に、２人・４仕事で末尾からの取得と待機中の先頭からの引き受けを比較する。`tests/work-stealing.test.js` は仕事の保存、同時進行、再生・達成条件を検査。固定仕事・引き受け費用０の模型で、実スレッドや一般の性能・進行保証は未評価。

依頼975は [CMU の負荷分散とスケジューリング費用](https://www.cs.cmu.edu/afs/cs/academic/class/15210-f17/www/concurrency.html)を参考に、依頼974の仕事で１回の引き受け準備を０・５・６刻みとする固定条件を比較する。`tests/work-stealing-cost.test.js` は同時進行、準備時間、保存と達成を検査。青だけが待つ模型で、実際の通信・同期費用や一般の最適性は未評価。

依頼1157は [CS2023 の PDC 分類表](https://csed.acm.org/pdc-cs-core/)を参考に６つの依頼と代表的な働き手、通信、用途、目的を対応付ける。分類は相互排他的ではなく、実装や一般的な設計能力の評価ではない。`tests/pdc-landscape.test.js` は分類の構成、保存と達成条件を検査する。

依頼 `harbor-parallel-pipeline` の操作、検証、評価の範囲は[港と谷の並列作業の検証](pdc-parallel-foundations-audit.md)を参照。

操作、検証、評価の範囲は[知らせが届いた時に、別の活動を始められました](workshop-start-a-calculation-when-a-message-reaches-the-workshop-audit.md)を参照。

操作、検証、評価の範囲は[同時に計算して、四か所の累積和を求められました](workshop-finish-the-running-total-one-round-at-a-time-audit.md)を参照。

操作、検証、評価の範囲は[仕事ごとに合う計算の置き場所を決められました](workshop-choose-where-to-run-each-kind-of-guild-work-audit.md)を参照。

操作、検証、評価の範囲は[表の計算を分担し、値を失わない条件を確かめられました](workshop-check-the-matrix-totals-on-more-than-one-calculator-audit.md)を参照。

操作、検証、評価の範囲は[札を並行に並べ、検索できる形にまとめられました](workshop-merge-sorted-piles-and-check-when-helpers-pay-off-audit.md)を参照。

操作、検証、評価の範囲は[違う道から見つけた地点を一度ずつ調べられました](workshop-mark-the-next-trail-frontier-without-counting-a-place-twice-audit.md)を参照。

操作、検証、評価の範囲は[二つの箱の境目も含めて温度を計算できました](workshop-share-the-edge-temperatures-before-the-next-tick-audit.md)を参照。

操作、検証、評価の範囲は[違う枝を別々に試して、三つの条件を満たせました](workshop-split-the-guilds-logic-puzzle-into-two-cases-audit.md)を参照。

操作、検証、評価の範囲は[四本の光が球に触れる場所を確かめられました](workshop-trace-four-rays-against-the-glass-sphere-audit.md)を参照。

操作、検証、評価の範囲は[空いている台へ仕事を移し、期限のある札も間に合いました](workshop-move-waiting-jobs-to-the-first-free-workbench-audit.md)を参照。

操作、検証、評価の範囲は[同じ注文を二度受け付けず、在庫を守れました](workshop-accept-each-warehouse-order-only-once-audit.md)を参照。

操作、検証、評価の範囲は[小さな値と大きな値を受け取り、平均を確かめられました](workshop-average-deliveries-of-small-and-very-large-values-audit.md)を参照。

操作、検証、評価の範囲は[二つの計算方法を、時間と電力量で評価できました](workshop-compare-the-two-guild-calculators-under-the-same-test-audit.md)を参照。
