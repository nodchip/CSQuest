# SEC-Engineering：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.261–262。[既存の調査](sec-engineering.md)と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。固定された脅威、前提と対策の模型は実際の設計・実装能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 誤り・事故・攻撃下でも信頼できるシステム | 検証済み | 誤入力・保管事故・権限のない変更に備える条件、停止と保持、復旧を比較 |
| 2 | CS Core | プライバシー機能・制御の設計と導入 | 検証済み | 見通し、管理の仕組み、必要な識別を目的に合わせ、期限と復旧した写しの扱いを選択 |
| 3 | CS Core | 問題・状況の分析 | 検証済み | 事業の目的、情報、届ける相手、資産の位置を選び、確認するときの情報を区別 |
| 4 | CS Core | 時間・費用・リスク等のトレードオフ | 検証済み | 導入期間・予算・失う価値・許容される残余リスクを比較し、前提と見直しを選ぶ |
| 5 | KA Core | 要件・保護・試験・評価を含む安全な設計 | 検証済み | 機能・保護が要る情報・副作用・失敗の条件を並べ、検査結果と比べる |
| 6 | KA Core | 要件・対策・脅威・脆弱性の分析 | 検証済み | 名簿の閲覧に関する要件、脅威、既知の設定の弱さと制御を対応づける |
| 7 | KA Core | 通信・物理・社会・ソフトウェア・供給網等の攻撃面 | 検証済み | 通信・機器、施設、人、ソフトウェア、供給元に関する境界と制御を対応づける |
| 8 | KA Core | 認証悪用、盗聴、偽装、改変等の攻撃手法 | 検証済み | 認証・偽装、盗聴・改変、通信妨害、入力や権限の弱点を、観測と守る性質から防御側で分類 |
| 9 | KA Core | 製品の仕様・適応性に対する構成証明 | 検証済み | 署名者、成果物の値、期待するビルド条件、実行時の仕様や用途への適合を区別 |
| 10 | KA Core | サイバーフィジカルシステムの設計・開発 | 検証済み | 物理の状態と制御の手順、センサー・作動・現地確認、時間の上限と安全な中断の試験を選ぶ |
| 11 | KA Core | 信頼できる計算環境：信頼の基点、署名、仮想化等 | 検証済み | 信頼の基点、起動の検査・測定、機器と鍵の保護、仮想機械とコンテナの共有範囲を比較 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | システムの脅威モデルを作成 | ゲーム内の代替評価を検証済み | 固定図へ主体、資産、境界、脅威、制御、残る弱点を一組ずつ置く |
| 2 | CS Core | 指定された状況を分析し安全な解決策を考える | ゲーム内の代替評価を検証済み | 雨と通信断、異常な変更要求、利用者の必要から、継続する案内と停止する更新を選ぶ |
| 3 | CS Core | 性能・リスク・費用を比較 | ゲーム内の代替評価を検証済み | 年の確率と損失額から期待損失を計算し、案内の時間と導入費を照合 |
| 4 | KA Core | 要件を満たす対策を設計 | ゲーム内の代替評価を検証済み | 公開と更新の分離、認可、監査、保管と復旧を要件へ対応づける |
| 5 | KA Core | 対策の有効性を評価 | ゲーム内の代替評価を検証済み | 許可された変更と拒否、台帳の変化、監査記録を比較し、保証の範囲を判断 |
| 6 | KA Core | 脆弱性を特定し軽減 | ゲーム内の代替評価を検証済み | 固定の所見を権限・信頼境界・供給元の弱い設定へ対応させ、軽減と修正後の検査を選ぶ |
| 7 | KA Core | データ科学・AI等の創発的な振る舞いを評価・予測 | ゲーム内の代替評価を検証済み | 利用の偏りが次の警報へ戻る循環を読み、通過人数と報告数・率をもとに条件付きで予測 |

`tests/threat-planning.test.js`、`tests/threat-assumptions.test.js`、`tests/control-validation.test.js` と関連する試験は固定模型の一部を検査する。各経路の影響点は架空であり実際のリスク推定ではない。出典・前提・限界は[既存の調査](sec-engineering.md)を参照。未照合は未実装の証拠ではない。

依頼805は攻撃者既知の番号が認証前の旅人に設定されたと仮定し、認証時に番号を維持する場合と旧番号を失効し新番号へ交換する場合を比べる。後者でも新番号の漏出を仮定すると攻撃者の要求は許可され、受付側でログアウト時に失効すると拒否される。１セッションの模型であり、実際のセッション管理の安全性や実攻撃の成立は評価しない。参考：[OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)。

依頼1272は [NIST の OT セキュリティ指針](https://csrc.nist.gov/pubs/sp/800/82/r3/final)を参考に、４刻・固定流量の架空の水槽で、古い観測への止水と新しい時刻の誤値を比較する。`tests/water-sensor-safety.test.js` は各刻の水位、流入と途中記録を検査する。実際の水門、センサー、制御機器、故障率や安全性は評価せず、認証をモデル化していない。

依頼1272では最初の観測後に予想を変えられない。誤答時は当該条件を初期状態に戻して再挑戦する。他の条件の記録は保持する。この変更前の確認済み記録はそのまま保持し、当時の予想が観測前に選ばれたかは判別できない。

操作、検証、評価の範囲は[事故や誤りで受付が止まっても、出航の知らせを届けよう](workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures-audit.md)を参照。

操作、検証、評価の範囲は[連絡先を受け取ってから消すまで、港の記録の扱いを設計しよう](workshop-trace-a-ferry-contact-record-through-access-correction-and-retention-audit.md)を参照。

操作、検証、評価の範囲は[港の図に、守る情報、外とつながる境目、確かめる条件を置こう](workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations-audit.md)を参照。

操作、検証、評価の範囲は[知らせを守る二つの案を、待ち時間と残る損失で比べよう](workshop-compare-ferry-safeguards-by-time-cost-and-remaining-risk-audit.md)を参照。

操作、検証、評価の範囲は[決めた守りが働くか、許される操作と断る操作で確かめよう](workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions-audit.md)を参照。

操作、検証、評価の範囲は[港の問題を、通信、機器、人、部品のどこで守るか考えよう](workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries-audit.md)を参照。

操作、検証、評価の範囲は[作り方の証拠と、道具が起きるときの守りを調べよう](workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain-audit.md)を参照。

操作、検証、評価の範囲は[橋の模型で、条件がそろったときだけ動かし、止まるまでの時間も確かめよう](workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge-audit.md)を参照。

操作、検証、評価の範囲は[警報を出した結果、次の日の記録がどう変わるか予想しよう](workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day-audit.md)を参照。
