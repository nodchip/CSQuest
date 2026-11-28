# HCI-SEP：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.181–182。[既存の調査](hci-society.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。原典の学習成果番号は区分ごとに「2」が重複するため、区分を併記する。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | ユニバーサル・利用者中心の設計 | 検証済み | 利用場面、複数方法、作業の観察で広い利用可能性を試す |
| 2 | CS Core | 説明責任 | 検証済み | 設計から運営まで、判断の理由と担当・訂正の経路を割り当てる |
| 3 | CS Core | アクセシビリティと包摂的設計 | 検証済み | ３つの利用方法を比較し、同じ用件へ到達する設計と評価を選ぶ |
| 4 | CS Core | 設計の評価 | 検証済み | 固定の昼・夜・保守の所見を分類し、次の試験を選ぶ |
| 5 | CS Core | システム設計 | 検証済み | 複数窓口、正式な台帳、変更記録、現地の運用を合わせて設計 |
| 6 | KA Core | 参加型・包摂的な設計過程 | 検証済み | 課題、試作、評価、意思決定に当事者が関与できる案を選ぶ |
| 7 | KA Core | 環境、素材、社会、安全、プライバシー、倫理などへの影響評価 | 検証済み | 端末内・共通の処理の６観点と比較期間・条件の影響を選ぶ |
| 8 | Non-core | VR・AR・MR の事例 | 検証済み | 橋を説明する架空の３方式のデータ、環境、安全を比較 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | プロジェクトに統合された利用者中心の設計を実施 | ゲーム内の代替評価を検証済み | 計画、試作、作業の測定、日没・更新の再評価をつなぐ |
| 2 | CS Core | 設計の社会・共同体への潜在的影響を特定し批判的に検討 | ゲーム内の代替評価を検証済み | 予約経路での利益、環境・公開範囲・混雑・負担、記録と見直しを比較 |
| 2 | KA Core | 最近の非包摂的設計の実例・社会的影響・改善を論じる | ゲーム内の代替評価を検証済み | 司法省の2024年とFTCの2023年の資料２件を比較し、社会的影響・設計と運用の改善を選択 |
| 3 | KA Core | 設計の影響と波及効果を特定 | ゲーム内の代替評価を検証済み | 保守の担当、通信や端末、周囲・他の組合に移る影響を識別 |
| 4 | Non-core | VR・AR・MR のプライバシー影響を評価 | ゲーム内の代替評価を検証済み | 参加者と同席者の情報、処理・継続、保存・代替を選ぶ |

依頼1107は [FTC の2023年の Rite Aid への申立て](https://www.ftc.gov/news-events/news/press-releases/2023/12/rite-aid-banned-using-ai-facial-recognition-after-ftc-says-retailer-deployed-technology-without)を基に、誤警告と客への影響、店舗の地域単位で報告された差、利用の必要性や独立確認を考える。申立てと架空の受付の模型を区別し、地域単位の結果を個人の人種や確率に当てはめない。実例の独自調査、自由な批判・改善提案、真偽や法的責任の判断は評価しない。`tests/alert-review.test.js` は保存互換と受付の固定場面を検査する。

操作、検証、評価の範囲は[道案内を計画し、使う人の試験から見直そう](workshop-integrate-traveler-feedback-and-testing-into-a-route-project-audit.md)を参照。

操作、検証、評価の範囲は[予約の仕組みを整え、困ったときに誰が対応するか決めよう](workshop-design-a-reservation-system-with-visible-ownership-and-community-impact-audit.md)を参照。

操作、検証、評価の範囲は[道具や伝え方が異なる人と、迂回の案内を一緒に作ろう](workshop-co-design-an-accessible-detour-with-people-using-different-tools-audit.md)を参照。

操作、検証、評価の範囲は[案内の仕組みを変えると、どこに負担が移るかを調べよう](workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information-audit.md)を参照。

操作、検証、評価の範囲は[橋の展示で使う情報を選び、周りの人の映り込みを減らそう](workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs-audit.md)を参照。

操作、検証、評価の範囲は[最近の二つの事例を読んで、誰が使えなくなり、何を見直せるか調べよう](workshop-compare-two-recent-documented-cases-of-exclusion-in-design-audit.md)を参照。
