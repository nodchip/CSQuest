# SE-Teamwork：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.240–241。[既存調査](se-teamwork.md)と依頼・検査を照合。状態は[追跡方法](coverage-status.md)に従う。「未照合」は未実装の証拠ではなく、「部分」は項目全体の完成を意味しない。原典の細目を分けた場合、親と子は数値上で重複計上しない。実際の開発・協働・自由な説明やコード記述の能力は固定例だけでは直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 公式・非公式の意思疎通 | 検証済み | 口頭、短い会話、正式な記録と相手・目的を対応づける |
| 2 | CS Core | チーム内の対立と解決 | 検証済み | 違う目的・負担を見つけ、傾聴、共通の基準、試行、判断の手順を選ぶ |
| 3a | CS Core | ペア作業・群作業 | 検証済み | ２人・３人の役割と変更、確認、交代を選ぶ |
| 3b | CS Core | コードレビュー | 検証済み | 通常、境界、過大な予約の違いを見つけ、具体的な指摘と再検証を選ぶ |
| 3c | CS Core | 版管理による協働 | 検証済み | 実Gitの３段階と、現地の根拠を使った２親の統合を追う |
| 4-本体 | CS Core | 役割と責任 | 検証済み | 要望、実装、レビュー、運用の担当と受け渡しを選ぶ |
| 4a | CS Core | チームワークの利点 | 検証済み | 別の強みと独立した確認を使う案を選ぶ |
| 4b | CS Core | 協働のリスクと複雑さ | 検証済み | 確認待ち、重複、引継ぎ集中を見つけて計画を直す |
| 5 | CS Core | 責任分担・見積り・会議・予定 | 検証済み | AからDの順、並行の最短８時間、議題、担当、見直しを選ぶ |
| 6 | CS Core | 多様性と包摂 | 検証済み | 異なる道具や時間の検査と、意見の扱われ方を比較 |
| 7a | KA Core | 管理者・非技術チームとの連携 | 検証済み | 予算、移行、運用の判断に必要な伝え方と担当を選択 |
| 7b | KA Core | 顧客との連携 | 検証済み | 発注側の受取条件・変更の承認と伝え方を選択 |
| 7c | KA Core | 利用者との連携 | 検証済み | 利用現場の困りごとと作業を試す相手を選ぶ |
| 8 | KA Core | 対面・分散・混合チームのリスクと回復 | 検証済み | ４形態と情報・参加・一か所の故障、代替と回復を比較 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | CS Core | 効果的なチーム内の意思疎通 | ゲーム内の代替評価を検証済み | 固定の緊急事態で、情報、連絡経路、担当、確認を選ぶ |
| 2 | CS Core | 対立の原因・危険・利益を説明 | ゲーム内の代替評価を検証済み | 案への異議と人への批判を区別し、不一致の原因と利点を比較 |
| 3 | CS Core | 対立解消と問題解決を進行 | ゲーム内の代替評価を検証済み | 発言、評価、担当と期限のある解決手順を選ぶ |
| 4 | CS Core | 協働開発を効果的に行う | ゲーム内の代替評価を検証済み | 相手の条件を確認し、共同で試験を選び役割を回す |
| 5 | CS Core | 必要な役割と責任を提案・分担 | ゲーム内の代替評価を検証済み | 工程ごとの役割、責任者、代わりと検査を選択 |
| 6 | CS Core | 会議の議題を作成・遵守 | ゲーム内の代替評価を検証済み | 固定された議題の部品を目的、時間、判断と担当につなげる |
| 7 | CS Core | プロジェクトを通じてチーム形成・運営 | ゲーム内の代替評価を検証済み | 計画、実行、報告、再試験、振り返りで健全な運営を選ぶ |
| 8 | CS Core | 多様性と包摂の利点を促進 | ゲーム内の代替評価を検証済み | 違った観点を試験へ反映し、参加の仕組みから改善を選ぶ |
| 9 | KA Core | チーム外の関係者との連携を説明 | ゲーム内の代替評価を検証済み | 技術の内容を相手の目的に合う説明・試験・承認へ結びつける |
| 10 | KA Core | 多様な勤務形態に伴うリスクと対策を列挙 | ゲーム内の代替評価を検証済み | ４形態のつまずき、対策、回復時の学びを選択 |

依頼の前提・出典・検証と、一般化できない範囲は[既存調査](se-teamwork.md)を参照する。

依頼1066では、[Google のレビュー指針](https://google.github.io/eng-practices/review/reviewer/looking-for.html)を参考に、３つの架空の変更に対して通常条件と問題の条件を試し、問題箇所と影響を選び、修正後に両条件を再試験する。固定された３例であり、実コードのレビューや実際の協働能力を評価しない。`tests/peer-review.test.js` は修正前後の結果、旧途中記録と達成条件を検査する。

依頼1111は [Thoughtworks のペア作業の役割・課題](https://martinfowler.com/articles/on-pair-programming.html) と [Agile Alliance の群作業](https://agilealliance.org/glossary/mob-programming/) を参考に、依頼1066の３つの変更・試験結果を再利用する。２人・３人の固定例で、操作役、他の参加者の意見、修正前後の確認、役割交代と参加・疲労を扱う。仲間の発言は決められたもので、人数による品質向上や実際の協働能力は評価しない。`tests/pair-work.test.js` は２人数、各発言・操作順と復元・達成を検査する。

依頼1194は [Scrum Guide の検査と適応](https://scrumguides.org/scrum-guide.html) と [Google のレビュー指針](https://google.github.io/eng-practices/review/reviewer/) を参考に、固定の受付模型で役割を分担し、２条件の試験、問題担当、修正、再試験と別の担当による確認を行う。別担当による確認はこの依頼の約束で、Scrum 全体の要件とはしない。固定された２条件で実チーム運営や実システムの安全性は評価しない。`tests/team-project-cycle.test.js` は操作順、役割変更、修正後の再試験と履歴を検査する。

操作、検証、評価の範囲は[急ぎの知らせを届け、理由と担当を後から読める形にしよう](workshop-send-an-urgent-update-and-keep-a-written-team-decision-audit.md)を参照。

操作、検証、評価の範囲は[人を責めず、設計の意見が違う理由を調べよう](workshop-resolve-a-route-design-conflict-without-attacking-colleagues-audit.md)を参照。

操作、検証、評価の範囲は[二人や三人で作るとき、操作役を交代して別の目で確かめよう](workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work-audit.md)を参照。

操作、検証、評価の範囲は[予約数が在庫を超えるときの動きを確かめ、修正を提案しよう](workshop-review-a-reservation-change-with-an-inventory-boundary-test-audit.md)を参照。

操作、検証、評価の範囲は[共通の記録から二人が変えた箇所を見て、二つの案を統合しよう](workshop-merge-two-gate-reports-and-verify-the-common-base-audit.md)を参照。

操作、検証、評価の範囲は[工房の仕事を分け、直した内容を別の仲間と確かめよう](workshop-assign-roles-and-follow-a-team-plan-through-a-release-review-audit.md)を参照。

操作、検証、評価の範囲は[打ち合わせで決めることをそろえ、作業のつながりから予定を立てよう](workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule-audit.md)を参照。

操作、検証、評価の範囲は[別の経験が試験に生きるように、意見を出せる場所を増やそう](workshop-remove-barriers-so-more-guild-members-can-review-a-change-audit.md)を参照。

操作、検証、評価の範囲は[管理する人、頼んだ人、使う人と、それぞれ何を確かめるか決めよう](workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users-audit.md)を参照。

操作、検証、評価の範囲は[仲間が別の場所で働くとき、連絡が切れても続けられるようにしよう](workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams-audit.md)を参照。
