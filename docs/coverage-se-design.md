# SE-Design：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.242–244。既存の調査と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。親に子項目がある場合は子を追跡し、重複して数えない。固定模型は実際の合意形成・設計や自由な仕様記述を直接評価しない。

既存の調査：[se-design.md](se-design.md)。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | CS Core | 抽象の段階 | 検証済み | 全体の構造、操作の約束、内部の保存を区別 |
| 1b | CS Core | 関心の分離 | 検証済み | 表示、受付の規則、保存を別の責任へ割当 |
| 1c | CS Core | 情報隠蔽 | 検証済み | 直接編集を公開操作へ置き換え、内部書式を隠す |
| 1d | CS Core | 結合度・凝集度 | 検証済み | ２案の依存と一緒に変わる理由を分類 |
| 2a-i | CS Core | トップダウン・層構造 | 検証済み | 全体の予約を表示、規則、保存へ分解し隣接層の依存をたどる |
| 2a-ii | CS Core | データ指向アーキテクチャ | 検証済み | 実際のUint16Arrayでデータ自体を一致させ、２種類の配置と読み方を比較 |
| 2a-iii | CS Core | オブジェクト指向の分析・設計 | 検証済み | 倉庫の対象、個別の在庫、共通の操作と検査、他への影響を比較 |
| 2a-iv | CS Core | イベント駆動設計 | 検証済み | 実EventTargetで発行・購読・解除を照合し、配達の保証の範囲を区別 |
| 2b | CS Core | 標準アーキテクチャ | 検証済み | 層、パイプ・フィルター、MVC、クライアント・サーバー、RESTの観点、マイクロサービスを比較 |
| 2c | CS Core | 部品の境界・依存 | 検証済み | 画面→受付→保存の依存、公開の境目と変更の範囲を確認 |
| 3 | CS Core | 大規模と小規模のプログラミング | 検証済み | 局所の動作と、境界・統合・運用・移行を比較 |
| 4 | CS Core | 正しさと別の品質・コードスメル | 検証済み | 合格する動作と、重複や変更が波及する兆候を区別 |
| 5a | KA Core | API の一貫性。学びやすさと誤りの起こりにくさ、API 内部と他の API に対する一貫性 | 検証済み | 学んだ順と意味を移せ、順序や単位の取り違えが起きにくい案を選択。同じ窓口内部の規則と他の窓口との共通の約束を区別 |
| 5b | KA Core | API の組合せ | 検証済み | ２操作をつないだ部分成功、同じ依頼、原子的な確定と補償の範囲を比較 |
| 5c | KA Core | 実装方法と分けて操作の影響を記す契約。事前条件・事後条件・不変条件 | 検証済み | 公開の効果、処理に必要な条件と内部の保存を分ける。事前・成功と拒否の事後・不変条件を整理し検査を選ぶ |
| 5d | KA Core | API の拡張性 | 検証済み | 任意の追加、既定値、古い呼び出しと応答、保存の互換性を検査 |
| 5e | KA Core | 明確で予測でき、次の行動が分かるエラー報告。契約違反の通知と、通知せず確実に扱える問題の処理 | 検証済み | エラーに種類、理由、直す方法と現在の状態を含める。人数の入力条件に違反した場合を明確に拒否。確認済みの重複と未確認の結果で内部回復の可否を区別 |
| 6 | KA Core | データと時間の不変条件 | 検証済み | 残席の非負と二重計上防止、9時以上17時未満の受付を確認 |
| 7 | KA Core | 構造・振る舞いのモデル | 検証済み | 構造の部品、数、保存と、振る舞いのメッセージの順を比較 |
| 8a | KA Core | データ構造の設計 | 検証済み | キー、辞書や門と時刻の索引を操作に合わせて判断 |
| 8b | KA Core | 保存システム | 検証済み | 実SQLiteで永続のファイルを開き直し、索引と結果の一致を照合 |
| 9a | KA Core | 設計が満たす要件の追跡 | 検証済み | R1〜R3で、設計、実装予定、試験の根拠と欠落を照合 |
| 10 | Non-core | クラス図・ER 図・シーケンス図 | 検証済み | ３図の要素と伝達目的を選択 |
| 11 | Non-core | 設計品質の測定・分析 | 検証済み | 固定の遅延の平均100/120と停止時の4/10対10/10を計算し範囲を記録 |
| 12a | Non-core | 最小権限 | 検証済み | 関所で伝令と記録係の作業に必要な権限を選び、過剰な権限を与えたときと比較する。[検証記録](gate-ledger-policy-audit.md) |
| 12b | Non-core | 安全側の初期値 | 検証済み | 規則にない役割・操作、本人確認の失敗では許可しない設計を試す。正当な利用への影響と復旧後の再確認も扱う。[検証記録](gate-ledger-policy-audit.md) |
| 12c | Non-core | 心理的受容性 | 検証済み | 利用者が理解し、普段の作業に合う保護と回復操作の候補を選択 |
| 13 | Non-core | 効率・信頼性・使いやすさ等のトレードオフ | 検証済み | 通常時、停止時、代替の鮮度の意味と利用者の理解を比較 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 概要設計から標準アーキテクチャを特定 | ゲーム内の代替評価を検証済み | ２資料から６つの関係の根拠と方式を照合する |
| 2 | CS Core | 設計パラダイムを選び原則の適用を説明 | ゲーム内の代替評価を検証済み | ３つの目的から層を選択し、責任と依存を固定ケースに適用 |
| 3 | CS Core | 設計を関心分離・情報隠蔽に沿うよう修正 | ゲーム内の代替評価を検証済み | 倉庫を直接扱う悪い設計から、規則と境界を保つ設計を選ぶ |
| 4 | CS Core | 部品間の依存を特定 | ゲーム内の代替評価を検証済み | 内部形式の変更と操作の約束の変更を区別して影響を特定 |
| 5 | KA Core | API と不変条件・契約・エラーを設計記録 | ゲーム内の代替評価を検証済み | 固定の契約部品から要求と効果・不変条件・エラーを記録 |
| 6 | KA Core | API の一貫性・組合せ・拡張性を評価 | ゲーム内の代替評価を検証済み | ２案で３性質を識別し、新旧の使い手と操作の受け渡しを照合 |
| 7 | KA Core | 既存設計へ新機能を追加 | ゲーム内の代替評価を検証済み | 既存の予約へ通知を追加し、旧・新・保存の経路を選ぶ |
| 8 | KA Core | 提示 API のためのデータ構造を設計 | ゲーム内の代替評価を検証済み | 番号取得と、門を指定した順序付きの一覧を実際の計画・結果へ対応 |
| 9 | KA Core | 設計が満たす要件を特定 | ゲーム内の代替評価を検証済み | 固定の表から設計確定・検査済み・不足の要件を選ぶ |
| 10 | Non-core | 自然言語の設計をクラス図に変換 | ゲーム内の代替評価を検証済み | 関係、属性・操作と多重度の部品を説明から選び対応づけ |
| 11 | Non-core | 最小権限・安全側の初期値に沿う修正 | ゲーム内の代替評価を検証済み | 過大・未確認の権限を絞り、担当と復旧を保つ設定に修正 |
| 12 | Non-core | 異なる品質で２設計を比較 | ゲーム内の代替評価を検証済み | ２案の３つの品質と使用条件、未検証の影響を選ぶ |

`tests/inventory-design.test.js`、`tests/composition-design.test.js`、`tests/design-smells.test.js`、`tests/design-journey.test.js` は固定模型の一部を検査する。前提・出典は既存の調査を参照。未照合は未実装の証拠ではない。

依頼1010は厳密な隣接層による受付、二つのフィルターの順序、仲介役を介した発行と購読を固定例で比較する。[Microsoft の設計方式](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/) と[パイプとフィルター](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)を参照。点検を飛ばす経路はモデル内の設計比較であり、すべての層構造が隣接層しか呼べないわけではない。イベント配達の１回成功は模型の仮定であり、実際の障害耐性や最適性を保証しない。`tests/architecture-workshop.test.js` で４受付条件、２工程順、４購読構成と保存・達成を検査する。

依頼1011は依頼1008・1009・1010の限定模型を遠征内で再利用し、命令の実行、記憶の読取り、薬棚の審査を順に使う。`tests/guild-relay.test.js` で進行条件、失敗からの回復、途中記録を検査する。個々の題材の限界は上記の通り。

依頼1108は [MDN のクラスとカプセル化](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Advanced_JavaScript_objects/Object-oriented_programming)を参考に、甲１個・乙０個の薬棚に対し、棚ごとの状態・共有状態と直接変更・検査付き操作を比較する。状態を持つ別インスタンスと、共通の設計・公開操作を扱う固定模型であり、他の有効な設計、実言語・並行性や一般の正しさを評価しない。`tests/object-design.test.js` は３構成の結果、保存・達成を検査する。

依頼1117は [NVIDIA のデータ指向設計の説明](https://developer.nvidia.com/blog/multi-gpu-programming-with-standard-parallel-c-part-1/) と [Intel の配置変換のトレードオフ](https://www.intel.com/content/www/us/en/developer/articles/technical/memory-layout-transformations.html) を参考に、４人×３値の配置と２つの仕事を比較する。４値単位の区画と初期状態は固定模型で、実機のキャッシュや速度は測定しない。原典の data-oriented architecture の語は本文中で定義されておらず、データ配置を軸とする低水準の設計はその一解釈に限る。`tests/data-layout-design.test.js` は４条件の番地・区画・復元を検査する。

依頼234・237は新旧窓口の併存と既定値の異なる窓口への移行を固定例で扱う。[Microsoft の API 設計](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/api-design) は互換性と旧版の併存、利用者の移行を説明する。234の順序は公開契約ではなく、利用者の暗黙の依存による影響を比較する。237の３利用者は固定で、各操作後に利用不能な利用者がいたかを記録し、復旧して達成しても中断を表示する。操作間の任意のタイミングや実サービスの無停止は保証しない。`tests/api-evolution.test.js`、`tests/api-migration.test.js` は固定例と記録の再現を検査する。

依頼1118は [Saltzer と Schroeder の設計原則](https://www.cs.virginia.edu/~evans/cs551/saltzer/) に基づき、明示された許可を基準とする初期拒否と拒否記録を基準とする初期許可を、許可済み・拒否済み・未登録の３人で比較する。人の権利と記録が既知で正しい固定模型で、認証・記録の管理・障害時・実システムは評価しない。依頼916は同文献の心理的受容性に関連し、３種類の復旧手段を４場面で比較するが、実利用者による検証は行っていない。`tests/access-defaults.test.js` と `tests/recovery-usability.test.js` は各模型を検査する。

遠征1119は依頼234の窓口の互換性と1118の初期判断の模型を村と王城で再利用する。村の一覧と王城の秘密の記録は別物で、各場所で３人を試し、不適切な案は変更して試し直す。`tests/design-security-journey.test.js` は進行制限・再試験・復元を検査する。両模型の制約はそのままで、一般的な API 設計や実際の権限管理の能力を直接評価しない。

操作、検証、評価の範囲は[予約の進め方と、記録の保存方法を分けよう](workshop-separate-a-public-reservation-operation-from-its-storage-details-audit.md)を参照。

操作、検証、評価の範囲は[受付の表示、規則、保存をつなぎ、変更すると影響する先を調べよう](workshop-trace-dependencies-and-keep-related-reservation-work-together-audit.md)を参照。

操作、検証、評価の範囲は[渡し舟の受付を、表から順に小さな仕事へ分けよう](workshop-decompose-a-ferry-request-from-the-top-into-tested-layers-audit.md)を参照。

操作、検証、評価の範囲は[予約札を一人ずつ並べる場合と、書く項目ごとに並べる場合を比べよう](workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays-audit.md)を参照。

操作、検証、評価の範囲は[二つの倉庫で別々に残りを持ち、決めた操作だけで変更しよう](workshop-model-two-lantern-stores-with-independent-state-and-checked-operations-audit.md)を参照。

操作、検証、評価の範囲は[門の閉鎖を知らせ、掲示と記録が別々に受け取れるようにしよう](workshop-send-gate-closure-events-to-independent-subscribers-audit.md)を参照。

操作、検証、評価の範囲は[部品どうしの仕事の渡し方から、どの設計方式か当てよう](workshop-recognize-six-architecture-styles-from-the-way-components-communicate-audit.md)を参照。

操作、検証、評価の範囲は[いま動く道具でも、規則を変えにくい理由を調べよう](workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system-audit.md)を参照。

操作、検証、評価の範囲は[似た予約の操作を同じ規則で使えるよう、二つのAPIを比べよう](workshop-compare-an-api-for-consistency-composition-and-extending-it-audit.md)を参照。

操作、検証、評価の範囲は[船と荷物の二つの予約を組み合わせ、片方で失敗した場合を決めよう](workshop-compose-two-reservation-operations-with-a-clear-failure-outcome-audit.md)を参照。

操作、検証、評価の範囲は[予約の入力と結果を決め、残席と受付時間の約束を確かめよう](workshop-write-an-operation-contract-and-check-data-and-time-invariants-audit.md)を参照。

操作、検証、評価の範囲は[新しい通知の希望を加え、古い予約の道具でも使えるようにしよう](workshop-extend-a-reservation-api-without-changing-older-callers-audit.md)を参照。

操作、検証、評価の範囲は[入力の誤りを具体的に知らせ、安全に処理できる場合を区別しよう](workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it-audit.md)を参照。

操作、検証、評価の範囲は[予約の種類、保存する情報、やりとりを別の図に表そう](workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation-audit.md)を参照。

操作、検証、評価の範囲は[便を番号で探したり、東門の便を時刻順に並べたりできる記録を設計しよう](workshop-choose-data-structures-and-a-storage-index-for-a-trip-api-audit.md)を参照。

操作、検証、評価の範囲は[要件と設計と試験を並べ、確かめていない経路を見つけよう](workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests-audit.md)を参照。

操作、検証、評価の範囲は[速い案内と、通信が止まっても代わりを読める案内を比べよう](workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs-audit.md)を参照。

操作、検証、評価の範囲は[必要な権限だけを渡し、誰でも困った状態から戻れる案を選ぼう](workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use-audit.md)を参照。
