# SEC-Governance：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.263。すべて KA Core。[既存調査](sec-governance.md)と教材を照合した。実組織の評価・実装、法的判断や自由な説明は固定例では評価しない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | 重要資産の脅威からの保護 | 検証済み | 重要な道具・記録・決定の依存先を調べ、停止・改変・開示に合う保護を選ぶ |
| 2 | KA Core | 組織目標・リスク評価とガバナンス | 検証済み | 必要なサービス目標、許容するリスク、権限と説明責任、見直しを判断 |
| 3 | KA Core | 機密性・完全性・可用性・説明責任・真正性・信頼性の管理 | 検証済み | ６性質を対象と観測に対応づけ、正常・拒否・停止の根拠を選ぶ |
| 4 | KA Core | 組織・課題・システム別の方針 | 検証済み | 全体の原則、モバイル持出しなど共通課題、個別システムの権限・期限と例外の管理を比較 |
| 5 | KA Core | 基盤のリスクの特定・軽減 | 検証済み | 資産と基盤の構成を調べ、ログ・権限・書き出しと保管の弱い場所を軽減 |
| 6 | KA Core | データ収集・バックアップ・保存期間・クラウド・通知 | 検証済み | 収集、写しと保存期間、クラウドの扱い、事故通知を一つの資産の経路に置く |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | 重要資産とその保護を説明 | ゲーム内の代替評価を検証済み | 必要なサービスの優先順位と、影響に対する個別の保護を選択 |
| 2 | KA Core | ガバナンス・管理・対策を例で区別 | ゲーム内の代替評価を検証済み | 評議会の方針、係の運用管理、技術的な保護の三種類を場面と対応づける |
| 3 | KA Core | 脅威を軽減する技術対策の説明・実装 | ゲーム内の代替評価を検証済み | 現在の役による更新、監査記録、失敗時の古い案内の部品を選択して、許可と拒否の結果を照合 |
| 4 | KA Core | プログラム・DB の漏えいリスクの特定・評価 | ゲーム内の代替評価を検証済み | 出力の個人情報とDBの広い閲覧、集計からの推論を別々に評価して対策を選ぶ |
| 5 | KA Core | 方針に沿うバックアップ戦略の設計・実装 | ゲーム内の代替評価を検証済み | 保護した写し、復元試験、RPOとRTOの数値、SQLiteを別ファイルへ復元した３行・２行の差を選ぶ |
| 6 | KA Core | 法的要件に基づく漏えい通知方針の議論・実施 | ゲーム内の代替評価を検証済み | GDPR 33条・34条の適用を仮定し、認知時点、監督機関と本人への通知、続報と記録を選ぶ |
| 7 | KA Core | クラウド委託のリスクと利点 | ゲーム内の代替評価を検証済み | 運用と拡張の利点、担当の境界、可用性・保管場所、移行と契約を比較する |

353の復旧時間は訓練を選んだ架空の条件であり、実際の復旧時間を保証しない。詳細と [NIST CSF FAQ](https://www.nist.gov/cyberframework/faqs) への参照は[既存調査](sec-governance.md)を参照。

依頼1269は [NIST クラウドの参照アーキテクチャ](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=909505)を参考に、２つの架空の契約で設備・OS・権限・控えの担当を照合し、公開設定、削除、提供者の停止を比較する。`tests/cloud-responsibility.test.js` は担当、設定、固定障害と復元を検査する。契約ごとに分担は異なり、この模型は実際の提供者、法令、復旧時間や一般のリスクを評価しない。

依頼1270は [欧州データ保護会議の漏えいの記録・通知](https://www.edpb.europa.eu/sme/assess-the-risks/data-breaches_en) と [NIST の通知方針の準備](https://www.nist.gov/blogs/manufacturing-innovation-blog/data-breach-notification-laws-how-manufacture-confident-response)を参考に、架空の３刻の期限、確認済みと未確定の初報、後からの補足を扱う。`tests/breach-notice.test.js` は遅延、やり直し、順序、履歴復元を検査する。架空の期限は実際の法域の要件ではなく、実法令の判断や実際の通知は行わない。

操作、検証、評価の範囲は[港で守るべき道具と記録を、止まったときの影響から選ぼう](workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals-audit.md)を参照。

操作、検証、評価の範囲は[評議会、管理する係、作業する道具の役割を分けよう](workshop-distinguish-governance-management-and-controls-at-the-harbor-council-audit.md)を参照。

操作、検証、評価の範囲は[案内を変えた人と、変えた内容を確かめられる仕組みを使おう](workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence-audit.md)を参照。

操作、検証、評価の範囲は[港全体の決まりを、持ち歩く道具と一つの帳面の設定に落とし込もう](workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy-audit.md)を参照。

操作、検証、評価の範囲は[道具の記録とデータベースの写しで、名簿が広がらないようにしよう](workshop-reduce-data-exposure-in-program-logs-and-database-exports-audit.md)を参照。

操作、検証、評価の範囲は[港の写しを別の場所で開き、いつまでの記録が戻るか確かめよう](workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits-audit.md)を参照。

操作、検証、評価の範囲は[漏えいの連絡を、監督する機関と影響を受けた人へ届けよう](workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices-audit.md)を参照。

操作、検証、評価の範囲は[外の保管庫へ任せる仕事と、港が引き続き確かめる仕事を決めよう](workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive-audit.md)を参照。
