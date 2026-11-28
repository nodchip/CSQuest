# SE-Reliability：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.250–251。[既存調査](se-reliability.md)と依頼・検査を照合。状態は[追跡方法](coverage-status.md)に従う。「未照合」は未実装の証拠ではなく、「部分」は項目全体の完成を意味しない。原典の細目を分けた場合、親と子は数値上で重複計上しない。実際の開発・協働・自由な説明やコード記述の能力は固定例だけでは直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 故障確率・平均故障間隔と欠陥 | 検証済み | 100時間に３回、平均約33.3時間と可用性約90.9％を計算し、原因と確率を区別 |
| 2 | KA Core | 用途別の信頼性要件 | 検証済み | 記念・道案内という２用途の失敗、期間、代替と検査を比較 |
| 3 | KA Core | 欠陥を減らし試験・レビューで除去 | 検証済み | 要件確認・設計レビュー・実験で欠陥抑制を選ぶ |
| 4 | KA Core | ソフトウェア・システムの故障時の振る舞い | 検証済み | 確認できない状態、代替、復旧と条件を判断 |
| 5 | KA Core | 欠陥の混入・除去のサイクル | 検証済み | 要件→実装→運用の混入、検出、修正、回帰を追う |
| 6 | KA Core | 失敗枠と無誤りを目指す方式 | 検証済み | 成功率と10件の枠、重大な誤りを防ぐ設計・検証を区別 |
| 7 | Non-core | 信頼性モデル | 検証済み | 一定の故障率と直列・並列、独立性のモデルを比較 |
| 8-本体 | Non-core | 障害許容の技法とモデル | 検証済み | 予備、二対三の照合、代替と計算、共通の原因を比較 |
| 8a | Non-core | 文脈ごとの障害許容 | 検証済み | 応答を続ける用途と、結果を照合する用途で方法を選ぶ |
| 9 | Non-core | レビュー・試験・モデル検査 | 検証済み | レビュー、実行の試験、TLCの容量２・３状態で得る根拠を分類 |
| 10 | Non-core | 依存する故障領域と独立性 | 検証済み | ２経路に共通する記録と電源、独立と同時故障を判定 |
| 11 | Non-core | 測定・監視・警報 | 検証済み | 最小試行100、閾値超過の連続二窓、原因と回復・未観測を区別 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | 必要な信頼性の決定 | ゲーム内の代替評価を検証済み | 害の違いと試す条件を見て、確認すべき目標と代替を選択 |
| 2 | KA Core | 高信頼性の達成の困難 | ゲーム内の代替評価を検証済み | 不明な故障、有限の証拠、予防と運用の組合せを選ぶ |
| 3 | KA Core | 各段階での欠陥抑制 | ゲーム内の代替評価を検証済み | 段階ごとの対策と、見つかった条件を試験へ戻す判断 |
| 4 | Non-core | 複数の方法による信頼性推定 | ゲーム内の代替評価を検証済み | 観測の0.99、時間の0.9802、独立な構成の２計算を照合 |
| 5 | Non-core | 指定の信頼性を達成する構成 | ゲーム内の代替評価を検証済み | 必要な成功数と固定の確率から構成を選び、前提を明示 |
| 6 | Non-core | 冗長化による障害許容 | ゲーム内の代替評価を検証済み | 予備の切替、複数の選択、判断する部分の試験を分類 |
| 7 | Non-core | 単一障害点の特定 | ゲーム内の代替評価を検証済み | 依存の表から共通の故障と予備経路の残るリスクを特定 |

依頼の前提・出典・検証と、一般化できない範囲は[既存調査](se-reliability.md)を参照する。

操作、検証、評価の範囲は[故障した回数と、案内を使えた時間を数え分けよう](workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log-audit.md)を参照。

操作、検証、評価の範囲は[記念の表示と、道を案内する表示で、どこまで止まってよいか決めよう](workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information-audit.md)を参照。

操作、検証、評価の範囲は[いつ誤りが入ったかを見て、次に同じことが起きないようにしよう](workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback-audit.md)を参照。

操作、検証、評価の範囲は[失敗を何件まで数えるかと、起きてはいけない誤りを分けよう](workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors-audit.md)を参照。

操作、検証、評価の範囲は[観察の割合と、故障を仮定して計算した確率を比べよう](workshop-estimate-reliability-with-observed-rates-and-two-probability-models-audit.md)を参照。

操作、検証、評価の範囲は[故障したとき何を続けるかに合わせて、道具の予備を選ぼう](workshop-design-fault-tolerance-for-two-different-route-services-audit.md)を参照。

操作、検証、評価の範囲は[設計の点検、実際の試験、状態の検査を一緒に使おう](workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability-audit.md)を参照。

操作、検証、評価の範囲は[二つの道があっても、同時に止まる場所を見つけよう](workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent-audit.md)を参照。

操作、検証、評価の範囲は[失敗を数え、少数の記録と繰り返す異常を区別して知らせよう](workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match-audit.md)を参照。
