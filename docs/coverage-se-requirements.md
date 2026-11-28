# SE-Requirements：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.242–244。既存の調査と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。親に子項目がある場合は子を追跡し、重複して数えない。固定模型は実際の合意形成・設計や自由な仕様記述を直接評価しない。

既存の調査：[se-requirements.md](se-requirements.md)。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | KA Core | 機能要件を文書化・構造化 | 検証済み | 立場と目的、条件、正常・例外、期待結果を選ぶ |
| 1b | KA Core | 記述方法による設計・実装への支援 | 検証済み | 要件F-1/F-2の実装の担当・受入試験を結ぶ |
| 1c | KA Core | 特定の記述方法の長所・短所 | 検証済み | 目的の会話、前提・例外の明示、変更の費用を比較 |
| 2 | KA Core | 整合性・妥当性・完全性・実現可能性 | 検証済み | A/Bの矛盾、時間と環境の不足、目的と実行できる条件を確認 |
| 3a | KA Core | 利用者・管理者等の要件源 | 検証済み | 利用者、管理者、受付、保守や資料から必要を集める |
| 3b | KA Core | 質問紙・面接・行動分析等の収集方法 | 検証済み | 幅、深さ、行動、偏りと費用で３方法を比較 |
| 4 | KA Core | 非機能要件・品質特性 | 検証済み | 性能の負荷・p95と入力方法、機能との個別の合格を確認 |
| 5 | KA Core | 倫理を含むリスクの識別・管理 | 検証済み | 古い情報による安全と、意図しないデータ利用の影響を比較し担当を決める |
| 6 | KA Core | 要件仕様の伝達・形式化 | 検証済み | 状態、入力、条件と結果の表・試験、意思疎通と未決を区別 |
| 7 | Non-core | 要件収集・確認のための試作 | 検証済み | 空き・満員の模型を操作し、要件の検証と新しい要求の収集を区別 |
| 8 | Non-core | 要件変更と影響 | 検証済み | 新規上限と旧記録の互換性、入力・受付・保存・試験の影響を特定 |
| 9a | Non-core | 工数を見積もる方法 | 検証済み | ３点の加重平均と幅、最頻を選ぶ |
| 9b | Non-core | 見積りと実時間の比較 | 検証済み | 合計約8.67時間と固定の実績12時間、差の原因を比較 |
| 9c | Non-core | 見積りの難しさと経験 | 検証済み | 追加される仕事や確認の範囲を調べ、次に幅を見直す |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 要件収集方法を複数観点で比較 | ゲーム内の代替評価を検証済み | ３つの方法を目的、回答範囲、理由と偏りに基づき選ぶ |
| 2 | KA Core | 機能要件を捉える２方法と適用場面を区別 | ゲーム内の代替評価を検証済み | 短い利用者物語と詳しいユースケースを選ぶ場面を判断 |
| 3 | KA Core | 要件から必要・許可・禁止の振る舞いを識別 | ゲーム内の代替評価を検証済み | 残席条件と表示方式から３種類を判定し未規定を区別 |
| 4 | KA Core | 単純なシステムの要件を収集 | ゲーム内の代替評価を検証済み | 船の予約、満員、運用の手段とまだ確かめる条件を選択 |
| 5 | KA Core | 新要件による変更箇所を特定 | ゲーム内の代替評価を検証済み | 上限変更を入力・処理・記録・試験と運用へ追う |
| 6 | KA Core | 機能要件と非機能要件を識別 | ゲーム内の代替評価を検証済み | 予約番号、時間、キーボードの３条件を分類し結果を判定 |
| 7 | Non-core | 要件確認の試作品を作る | ゲーム内の代替評価を検証済み | 部品を置く案を選び、二つの場面を試して次の要件を選択 |
| 8 | Non-core | 工数を見積り実績と比較 | ゲーム内の代替評価を検証済み | 3件の作業の見通しと固定実績を同じ単位で照合する |
| 9 | Non-core | 依存とリスクを考慮した作業順 | ゲーム内の代替評価を検証済み | 依存する４作業の順と、早く影響を調べる方法を選ぶ |
| 10 | Non-core | 単純なシステムの要件仕様を書く | ゲーム内の代替評価を検証済み | 固定の用語、条件、状態変化、例外と検査を仕様へ組み立て |

`tests/requirements.test.js`、`tests/research-methods.test.js`、`tests/design-journey.test.js` は固定模型の一部を検査する。前提・出典は既存の調査を参照。未照合は未実装の証拠ではない。

依頼1072は [NASA の３点見積り](https://www.nasa.gov/pdf/420297main_NASA-SP-2010-3403.pdf)と [CMU の依存関係による日程](https://www.cmu.edu/cee/projects/PMbook/10_Fundamental_Scheduling_Procedures.html)を参考に、架空の４作業で楽観・最頻・悲観の単純平均を使う。見積り２人は７日９人日、固定実績２人は10日12人日、見積り１人は９日９人日。１作業１人、中断・休日・干渉なしであり、平均は期限を保証せず、確率や実績を推定しない。`tests/estimate-schedule.test.js` は合法な操作列を列挙し最短日数、依存、復元を検査する。

操作、検証、評価の範囲は[渡し舟の受付で、誰が何をできるようにするか決めよう](workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement-audit.md)を参照。

操作、検証、評価の範囲は[短い利用者物語と、手順を詳しく記す利用場面を使い分けよう](workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case-audit.md)を参照。

操作、検証、評価の範囲は[食い違う約束を直し、必要・許される・禁止される動作を調べよう](workshop-check-whether-reservation-requirements-are-consistent-and-testable-audit.md)を参照。

操作、検証、評価の範囲は[旅人、受付係、道具を守る人から、違う用件を集めよう](workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers-audit.md)を参照。

操作、検証、評価の範囲は[船を予約する機能と、速さや使いやすさの約束を分けよう](workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets-audit.md)を参照。

操作、検証、評価の範囲は[失敗したときの影響が大きい条件を、早めに試そう](workshop-schedule-early-tests-for-the-riskiest-route-requirements-audit.md)を参照。

操作、検証、評価の範囲は[受付の状態がいつ変わるかをそろえ、確かめられる仕様にしよう](workshop-assemble-a-reservation-specification-from-checkable-state-transitions-audit.md)を参照。

操作、検証、評価の範囲は[渡し舟の受付の試作を組み立て、満員のときに何が必要か確かめよう](workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement-audit.md)を参照。

操作、検証、評価の範囲は[予約の上限を変えると、どこを作り直すか調べよう](workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records-audit.md)を参照。

操作、検証、評価の範囲は[早い場合と遅い場合を見積もり、作業記録と比べよう](workshop-compare-three-point-effort-estimates-with-a-recorded-work-log-audit.md)を参照。
