# SPD-SEP/Mobile：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.309–312。[既存調査](spd-sep.md)と照合。すべて Non-core。「未照合」は未実装の証拠ではない。固定例は実際の調査・設計・自由な説明能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | プライバシーとデータ保護 | 検証済み | 目的と必要な精度、利用中の取得、共有先、保存・削除を決める |
| 2 | Non-core | モバイル設計のアクセシビリティ | 検証済み | 文字の拡大、操作対象の間隔、読み上げ名・状態、入力の代替を選ぶ |
| 3 | Non-core | セキュリティ | 検証済み | 通信の保護、アプリとサーバーの権限の境界、鍵の保管と更新を検査 |
| 4 | Non-core | モバイル技術の社会的影響 | 検証済み | 連絡や情報の利便性、常時接続の負担、端末や通信の差を比較 |
| 5 | Non-core | AI・アルゴリズムの倫理的利用 | 検証済み | 根拠と制約、不確かな提案の保留、説明と選ばない権利を比較 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | Non-core | モバイルアプリのプライバシー保護に関する責任 | ゲーム内の代替評価を検証済み | 設計者・運営者の説明、承認、運用点検、削除記録と問い合わせを区別 |
| 2 | Non-core | 障害のある人が使えるモバイルアプリの設計 | ゲーム内の代替評価を検証済み | 異なる操作手段で港選択、確認、訂正を行う評価計画を選ぶ |
| 3 | Non-core | モバイル開発における安全なコーディング | ゲーム内の代替評価を検証済み | 本人・別の旅人・未認証の試験例と入力・出力・記録の確認を選ぶ |
| 4 | Non-core | 通信・人間関係・精神的健康を含む社会的影響の分析 | ゲーム内の代替評価を検証済み | 複数の影響を仮の利用結果から分け、自己申告の限界と追加確認を選ぶ |
| 5 | Non-core | AI 利用時の倫理・公平性 | ゲーム内の代替評価を検証済み | 利用条件別の誤りの割合、件数と偏りの調査、訂正・異議申出を扱う |

各依頼の前提・出典・検証と限界は[既存調査](spd-sep.md)を参照。部分は例示範囲であり、項目全体の完成を意味しない。

操作、検証、評価の範囲は[現在地を使うとき、何をいつまで残すか決めよう](workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route-audit.md)を参照。

操作、検証、評価の範囲は[文字を大きくしても、旅の案内を同じ手順で使えるようにしよう](workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading-audit.md)を参照。

操作、検証、評価の範囲は[携帯の案内と予約記録を分け、安全に更新しよう](workshop-protect-a-mobile-ferry-booking-with-server-side-authorization-audit.md)を参照。

操作、検証、評価の範囲は[急ぎの便だけに気づけて、ほかの知らせは後で読めるようにしよう](workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route-audit.md)を参照。

操作、検証、評価の範囲は[近道の勧め方を比べ、旅人が直せるようにしよう](workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route-audit.md)を参照。
