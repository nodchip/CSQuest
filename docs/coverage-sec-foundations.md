# SEC-Foundations：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.257–258。[既存の基礎](sec-foundations.md)、[安全性の分析・設計](sec-engineering.md)と依頼の実装・テストを照合。状態は[追跡方法](coverage-status.md)に従う。固定模型は実システムの安全性や実務能力を証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 機密性・完全性・可用性、リスク、システム・攻撃者・利用者の視点 | 検証済み | データの流れから３性質と利用者への影響を確認し、修正の順を選ぶ |
| 2 | CS Core | 認証・認可とアクセス制御 | 検証済み | 本人確認の成否と、役割ごとの閲覧・更新の許可を区別する。役割が変わった場合も判断する。[検証記録](gate-ledger-policy-audit.md) |
| 3 | CS Core | 脆弱性・脅威・攻撃面・攻撃経路 | 検証済み | 接点、設定の弱さ、影響、守る条件を区別 |
| 4 | CS Core | DoS と DDoS | 検証済み | 観測済みの単一・分散由来の負荷と共有回線を比較し、飽和点ごとの対応を選ぶ |
| 5 | CS Core | 最小権限・安全な既定値・多層防御など | 検証済み | 最小権限、安全な既定値、設計公開、多層防御、接続場所に依存しない認可を選ぶ |
| 6 | CS Core | 安全性・プライバシー・性能などの兼ね合い | 検証済み | 制約を満たす案を選び、復旧・待ち時間・収集の影響を比較する |
| 7 | CS Core | AI が防御・攻撃に与える影響 | 検証済み | 同条件で誤報と見逃しを比較し、モデルを狙った悪用の可能性に対する第二の証拠を選ぶ |
| 8 | KA Core | 裁量・強制・役割・属性に基づくアクセス制御 | 検証済み | 同じ名簿をDAC、MAC、RBAC、ABACで判断し、一律規則と例外を区別 |
| 9 | KA Core | セキュリティ制御 | 検証済み | 予防・検出・復旧の制御をそれぞれ失敗状態に対応させる |
| 10 | KA Core | 信頼と信頼性 | 検証済み | 期限・用途・確認経路・依存先の故障を考慮して保管庫を信頼する条件を決める |
| 11 | KA Core | Web・クラウド・モバイルへの応用 | 検証済み | 公開表示と権限判定、保管場所の権限、端末の保持範囲と取消を分ける |
| 12 | KA Core | 組込み・サイバーフィジカルシステムの保護 | 検証済み | 通信の出所と鮮度・物理条件・センサー故障を切り分け、安全停止と現地判断を選ぶ |
| 13 | KA Core | 使いやすい安全性と人間中心設計 | 検証済み | 本人と付き添い・第三者の場面で、安全な復旧と利用のしやすさを選ぶ |
| 14 | KA Core | AI の安全性・信頼・検証・予期しない影響 | 検証済み | 定めた用途、権威ある資料、データ由来、再現可能・独立した評価、運用の境界と影響を選ぶ |
| 15 | KA Core | AI 構築・運用上のリスク | 検証済み | 選んだ資料、学習標本、判定の偏りと利用許諾を点検し、運用上のリスクを分ける |
| 16 | KA Core | ハードウェアと安全性 | 検証済み | 暗号の加速、隔離・最小権限、更新の適用範囲、共有資源とソフトウェアの関係を確認 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 攻撃可能性を評価 | ゲーム内の代替評価を検証済み | 資産・境界別の弱点と起こりやすさ・影響を評価し、修正の優先を選ぶ |
| 2 | CS Core | 特定した脅威への保護を設計・開発 | ゲーム内の代替評価を検証済み | 送り先の漏えい、時刻の誤変更を防ぐ権限規則を組み、６条件で試す。実システムの設計・実装は直接評価しない。[検証記録](gate-ledger-policy-audit.md) |
| 3 | KA Core | プライバシー被害の回避を説明 | ゲーム内の代替評価を検証済み | 収集、本人確認、周りに見える情報と保存を分け、意図しない開示を減らす設定を選ぶ |
| 4 | KA Core | 安全性とプライバシー原則を組み込んだシステムを開発 | ゲーム内の代替評価を検証済み | 固定の部品を組み、三層の信頼境界・情報最小化・紛失時の対応を照合 |
| 5 | KA Core | アクセス制御モデルの機能と性能を比較 | ゲーム内の代替評価を検証済み | 同じ利用例で機能を選び、仮定した属性参照回数と運用の負担を比べる |
| 6 | KA Core | 機械学習を使った安全性低下の例 | ゲーム内の代替評価を検証済み | AIによる偽の知らせを想定した監査記録から、どんな信頼が失われるかと独立した確認を選ぶ |
| 7 | KA Core | 機械学習を使った防御改善の例 | ゲーム内の代替評価を検証済み | 同じ標本で補助判断により見逃しを減らす案、監視の追加作業を区別 |
| 8 | KA Core | ソフトウェアに影響するハードウェアの脆弱性 | ゲーム内の代替評価を検証済み | 共有資源の観測で直接読めない情報にも影響し得ること、更新後の確認を選ぶ |

`tests/threat-planning.test.js`、`tests/threat-assumptions.test.js`、`tests/security-triad.test.js`、`tests/privacy.test.js` 等は各固定模型の一部を検査する。各前提と参考資料は[基礎](sec-foundations.md)・[安全性の分析](sec-engineering.md)を参照。未照合は未実装の証拠ではない。

依頼918は３観測器の固定報告に対し、A のみ・A と B の両方・３台中２台以上の判断を比較する。１台の誤警告や報告欠落を許容する例と、２台が同時に誤って危険な開門を許す例を扱う。報告元の確認と測定値の正しさを区別する。`tests/sensor-voting.test.js` は５場面・３方式の15条件、誤答と保存を検査。実機、観測器や判断器の独立性・故障率・安全性は未評価。参考：[NASA: Common Cause Failures](https://ntrs.nasa.gov/citations/20240013667)。

依頼917は水門への開門命令について、命令の認証・使用済み番号・観測された物理条件の確認を選び、偽造・再送・危険な状態と観測の食い違いを比較する。認証は番号を含む命令を保護するという仮定であり、観測器の正しさは保証しない。`tests/control-gate-security.test.js` は５場面と８設定の40条件、誤答と保存を検査。実機、鍵・センサー・通信断・期限や総合的な安全性は未評価。参考：[NIST: Guide to Operational Technology Security](https://csrc.nist.gov/pubs/sp/800/82/r3/final)。

依頼916は架空の本人３件と第三者１件について、普段の鍵のみ・公開情報による復旧・予備鍵と確認窓口の３方式を比較する。本人の受付は順に１・３・３件、第三者の受付は０・１・０件。窓口を利用でき、本人の追加証拠の検証に成功し第三者は失敗するという明示的な仮定の下での結果であり、実際の認証や不正防止を保証しない。`tests/recovery-usability.test.js` で12条件と集計、誤答時の進行、保存を検査。実利用者の参加、窓口の障壁、証拠検証の誤りや詐称は未評価。参考：[NIST: Customer Experience Considerations](https://pages.nist.gov/800-63-4/sp800-63b/customer/)。

操作、検証、評価の範囲は[渡し舟の名簿が通る場所をたどり、影響が大きい弱点を見つけよう](workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries-audit.md)を参照。

操作、検証、評価の範囲は[急に混んだ受付を調べ、旅人が出航の知らせを読めるようにしよう](workshop-keep-the-ferry-desk-available-during-an-overload-audit.md)を参照。

操作、検証、評価の範囲は[一つの門が開いても名簿を守れるようにしよう](workshop-protect-the-archive-with-independent-guards-and-safe-defaults-audit.md)を参照。

操作、検証、評価の範囲は[港の受付を、待ち時間と記録の残り方で比べよう](workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit-audit.md)を参照。

操作、検証、評価の範囲は[霧の見張りの警報を人が確かめられるようにしよう](workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors-audit.md)を参照。

操作、検証、評価の範囲は[名簿を読む許可を四つの決め方で比べよう](workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands-audit.md)を参照。

操作、検証、評価の範囲は[港に届いた写しを、誰の証明とどの記録で確かめるか決めよう](workshop-review-evidence-before-trusting-an-external-archive-audit.md)を参照。

操作、検証、評価の範囲は[掲示、保管、持ち歩く道具で、港の記録を分けて守ろう](workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service-audit.md)を参照。

操作、検証、評価の範囲は[水門の位置が分からないとき、安全な状態を保とう](workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree-audit.md)を参照。

操作、検証、評価の範囲は[札をなくした人が、身元の情報を人前に出さずに乗れるようにしよう](workshop-restore-a-lost-pass-with-an-accessible-private-help-desk-audit.md)を参照。

操作、検証、評価の範囲は[霧を知らせる道具を、作った工房とは別の係が確かめよう](workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm-audit.md)を参照。

操作、検証、評価の範囲は[作るときの記録と、使うときに届く報告の出所を点検しよう](workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages-audit.md)を参照。

操作、検証、評価の範囲は[速い計算の道具を使う前に、記録や鍵をどこで守るか決めよう](workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety-audit.md)を参照。
