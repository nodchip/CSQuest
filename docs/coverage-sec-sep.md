# SEC-SEP：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.258–259。[既存調査](sec-society.md)と教材を照合した。実際の調査・法令適合・システム構築は固定例で評価しない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | プライバシーの原則と実践 | 検証済み | 目的限定、最小化、通知・閲覧、保存と廃棄を選択 |
| 2 | CS Core | 安全性・プライバシーの破綻による社会的影響 | 検証済み | 利用不可と間接的な影響、代替手段が届かない割合と未把握を区別 |
| 3 | CS Core | セキュリティ・プライバシーの法令・規制 | 検証済み | 主体・対象・地域と例外を確認し、該当時の報告と通知を分ける |
| 4 | CS Core | 安全設計・プライバシーと職業倫理、倫理的な調査 | 検証済み | 権限範囲、最小限の記録、停止、機密を守る連絡と修正の確認を判断 |
| 5 | KA Core | 設計段階からのセキュリティ | 検証済み | 設計時点の境界、既定値、役割と履歴、設計レビュー・検証の条件を決める |
| 6 | KA Core | 設計段階からのプライバシー | 検証済み | 初期の用途とデータ経路、既定値、保存と消去を判断 |
| 7 | KA Core | 悪意ある AI・機械学習と安全・プライバシー | 検証済み | 事前に作られた架空の報告から来歴、別経路、個人情報の送信防止を選ぶ |
| 8 | KA Core | IoT 等の新技術が社会の安全・プライバシーに与える影響 | 検証済み | 現地の機能、集める記録、更新終了や撤去、住民への説明を比較 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | システムの安全性破綻による影響を計算 | ゲーム内の代替評価を検証済み | 27+18−6=39人、代替14人を引いた25人を別に集計し、未計測を判断 |
| 2 | CS Core | 安全に関する法に適合するシステムを構築 | ゲーム内の代替評価を検証済み | 報告義務を支える集計・担当・通知の部品を組み合わせる |
| 3 | CS Core | プライバシー規制を適用して設計 | ゲーム内の代替評価を検証済み | GDPR 5条・25条の一部を模した場面で、既定の範囲と必要な情報を選ぶ |
| 4 | KA Core | 法令に適合しないシステムの法的影響を評価 | ゲーム内の代替評価を検証済み | 該当する固定例で、報告や通知の不履行になる可能性と記録不足を判定する |
| 5 | KA Core | 利用者のプライバシーへの害を避けるシステムを構築 | ゲーム内の代替評価を検証済み | 個人の通過履歴を外に送らず人数を集計し、少人数区分の公開を扱う |

362の20件は停止窓口の申請予定数であり、原因・流出・被害人数を示さない。[NIST のインシデント対応](https://csrc.nist.gov/projects/incident-response)への参照と模型の前提は[既存調査](sec-society.md)を参照。

2026-11-04 に原典の SEC-SEP 項目と依頼1113の画面・模型・検証を照合した。1113は [EDPB の設計・初期設定による保護](https://www.edpb.europa.eu/topics/ai-and-technology/privacy-by-design-and-by-default_en)と [GDPR の原則の解説](https://www.edpb.europa.eu/sme/learn-the-basics/data-protection-basics_en)を参考に、２つの架空の目的に必要な項目の不足・過剰・適切な組合せを比較する。GDPR が適用されるという仮定の下でのデータ最小化の一部であり、法域の適用条件、処理の法的根拠、保存・アクセス・組織措置の実装や適法性は確認しない。`tests/privacy-design-law.test.js` は問題文と別に固定した必要項目と全32組合せを照合し、保存と達成条件を検査する。1191は３原則と架空の影響の比較で、全法域や個別の法的判断を評価しない。

依頼1196は [NIST の合成コンテンツの透明性とリスクに関する報告](https://www.nist.gov/publications/reducing-risks-posed-synthetic-content-overview-technical-approaches-digital-content) を参考に、架空の声と２画像で、本人に似た印象、来歴の欠如、署名の検証結果と文脈を別経路の記録と比較する。署名・別経路の結果は模型の仮定で、実際のメディア解析、署名検証、検出精度や安全性は評価しない。`tests/synthetic-evidence.test.js` は全選択肢と資料確認・途中保存を検査する。

依頼1319は [FDA の医療機器サイバーセキュリティ FAQ](https://www.fda.gov/medical-devices/digital-health-center-excellence/cybersecurity-medical-devices-frequently-asked-questions-faqs) と [2026年ガイダンス](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/cybersecurity-medical-devices-quality-management-system-considerations-and-content-premarket) を参考に、３部品の架空の版一覧、弱点を知らせる条件、修正、継続的な対応と連絡を操作する。524B の適用対象と実際の法令要件・ガイダンスを区別し、模型の一覧を完全な SBOM や法令適合と主張しない。`tests/device-security-plan.test.js` は８一覧、更新後の一覧無効化と復元を検査。実機・医療安全・実際の構築と法令全体の適合は未評価。

依頼1320は1319の架空の版を使い、２灯台の1.0を更新し、１灯台の1.1は更新対象外とする。版が不明な記録は確認するまで判断しない。停止・代替の調整、更新札の確認と点検の成功は模型の仮定で、実際の試験・署名・医療安全・法令適合は評価しない。`tests/device-update-journey.test.js` で手順の順序、版別の更新、復元を検査。参考：[FDA FAQ](https://www.fda.gov/medical-devices/digital-health-center-excellence/cybersecurity-medical-devices-frequently-asked-questions-faqs)。

操作、検証、評価の範囲は[欠航を伝えるために必要な連絡先だけを預かろう](workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation-audit.md)を参照。

操作、検証、評価の範囲は[港の受付が止まったとき、困った人の数を重複なく数えよう](workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting-audit.md)を参照。

操作、検証、評価の範囲は[港の事故時に、報告と本人への通知ができるようにしておこう](workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence-audit.md)を参照。

操作、検証、評価の範囲は[気づいた名簿の問題を、取り決めた範囲で港の係に伝えよう](workshop-report-a-harbor-archive-weakness-within-the-agreed-scope-audit.md)を参照。

操作、検証、評価の範囲は[掲示所を建てる前に、誰が時刻を変更できるか決めよう](workshop-design-a-harbor-timetable-service-with-security-built-in-audit.md)を参照。

操作、検証、評価の範囲は[道の利用人数を、旅人ごとの通り道を残さず数えよう](workshop-read-a-useful-path-counter-without-collecting-travel-histories-audit.md)を参照。

操作、検証、評価の範囲は[急な知らせを広める前に、港が出したものか確かめよう](workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel-audit.md)を参照。

操作、検証、評価の範囲は[通りの灯りが通信を失っても、近くの人が困らないようにしよう](workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data-audit.md)を参照。
