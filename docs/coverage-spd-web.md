# SPD-Web：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.303。[既存調査](spd-web.md)と依頼を照合。状態は[追跡方法](coverage-status.md)に従い、「未照合」は未実装の証拠ではない。子項目を記載した箇所は集計時に親と重複させない。実際の Web アプリの開発・運用や自由な説明は、固定例の達成だけでは評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | Web の言語 | 検証済み | HTMLの意味と組立て、CSSの配置・状態、ブラウザーのJavaScript、サーバー側のPHP等の層と役割を選択 |
| 2-本体 | KA Core | Web プラットフォーム・フレームワーク | 検証済み | 小さい静的サイト、UIの共通の部品、ルーティングやサーバー出力も提供する枠組みを比較 |
| 2a | KA Core | プラットフォームとクラウド | 検証済み | ブラウザー、静的ホスティング、サーバー、管理された記録の提供範囲と責任を区別 |
| 2b | KA Core | API と Web Components | 検証済み | 二つのネイティブWeb Componentで同じテンプレート・名前付きslot・結果を使い分け、APIとして返された固定の正常・利用不可を選択 |
| 3 | KA Core | SaaS | 検証済み | SaaSで提供者が稼働・本体更新を担う構成と、利用側が扱う権限・データ・通信を選択 |
| 4 | KA Core | DOM・アクセシビリティ等の Web 標準 | 検証済み | DOMと読み上げの構造、見出し・ボタンや展開の意味、名前とキーボードを選ぶ |
| 5 | KA Core | セキュリティとプライバシー | 検証済み | HTTPS、本人と対象ごとの認可、公開キャッシュと私的な検索、必要量と保存期間を選ぶ |
| 6 | Non-core | Web アプリの要件分析 | 検証済み | 役割別の読取り・変更、端末と回線、測れる成功条件、アクセシビリティ・プライバシーを試験に対応 |
| 7a | Non-core | クラウドホスティング | 検証済み | 静的な案内の配信と受付や記録の運用、提供される基盤と管理の範囲を区別 |
| 7b | Non-core | 拡張性と自動スケーリング | 検証済み | 受付一つ100件／分、３つ300件／分と共通の門240件／分、自動調整開始の遅れを比較 |
| 7c | Non-core | サービス費用の見積り | 検証済み | 時間と台数の費用に保存・配信費を加え、見積りの前提を判断 |
| 8a | Non-core | データ所在・アクセス経路 | 検証済み | 主記録・複製・バックアップ・公開配信、端末と管理者のアクセスを別に追い、条件を確認 |
| 8b | Non-core | データのアクセスと必要時の削除 | 検証済み | 必要時のアクセス、変更の整合性、期限後の現用・写し・復元の扱いを選ぶ |
| 9a | Non-core | モノリスとマイクロサービス | 検証済み | 一体型と独立したサービスの責任・更新・障害の違いを、ローカルのHTTPで観測 |
| 9b | Non-core | マイクロフロントエンド | 検証済み | 画面側を独立した機能でまとめる場合の共有、状態、ページの意味・操作の統合を判断 |
| 9c | Non-core | イベント駆動と REST の構成 | 検証済み | 現在の資源を読む応答と、通知を後から処理する構成、重複・到達と順序を比較 |
| 9d | Non-core | サーバーレスとオンデマンド | 検証済み | 運用を委ねる処理の起動・時間・費用・外部状態と、常時動く処理の前提を比較 |
| 10a | Non-core | 関係データベース | 検証済み | 表に分かれた便と予約をキーで関係づけ、実SQLiteの結合と整合性の条件を比較 |
| 10b | Non-core | NoSQL | 検証済み | キーと文書として扱う模型を照合し、問い合わせ・重複・一貫性の条件に合わせて選ぶ |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | マイクロサービスの Web アプリ設計・実装 | ゲーム内の代替評価を検証済み | 時刻・予約・共通入口を構成し、Nodeの２バックエンドとゲートウェイによる実HTTPの正常・部分停止を照合 |
| 2 | KA Core | ホスティング・サービス・拡張の制約 | ゲーム内の代替評価を検証済み | 保存と受付を置く条件、共有の上限・増設時間・費用を組み合わせた設計を選ぶ |
| 3 | KA Core | Web と汎用プログラミングの比較 | ゲーム内の代替評価を検証済み | 代替評価。端末内の合計と遠隔の予約について、入力、応答、接続がない場合の扱いを比較する。自由な比較は評価外。 |
| 4 | KA Core | SaaS と従来製品の比較 | ゲーム内の代替評価を検証済み | 共有、回線断、更新、費用と持出しの前提を確認し、各条件に合う方式を選ぶ |
| 5 | KA Core | Web 標準が開発に与える影響 | ゲーム内の代替評価を検証済み | ブラウザーや支援技術が標準の要素から得る役割と操作を確認し、実装・試験の違いを判断 |
| 6 | KA Core | Web アプリを標準に照らし評価 | ゲーム内の代替評価を検証済み | ブラウザー上の見本で文字の対比、キーボードの操作と見分けやすい名前を点検し、検査の範囲と改善を選択 |

803・804・805は画面と受付、状態、認証の模型で、実ネットワーク・サーバー・本人認証を再現しない。対象の前提と検査は[既存調査](spd-web.md)および `tests/web-three-tier.test.js`、`tests/web-session.test.js`、`tests/session-fixation.test.js` を参照。

依頼1289では見出し追加、色と枠、ボタンによる灯りの切替えに対応する札を選び、実際に見本を操作する。言語ごとにできることは重なるため、HTML の操作要素・CSS の状態による表現・JavaScript による内容変更もあると明示する。`tests/web-layers.test.js` は各札の選択・試行・操作・判定と保存の検証を行う。見本は固定されており、実際のコードの読み書き、PHP や他の技術を評価しない。参考：[MDN HTML](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content)、[CSS](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Styling_the_content)、[JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Adding_interactivity)。

依頼1290は [NIST の SaaS の定義](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf)と [CISA の SaaS での役割分担](https://www.cisa.gov/sites/default/files/2024-05/Software%20Transparency%20in%20SaaS%20Environments.pdf)を参考に、遠隔の共有記録と同期しない端末内の記録を、通信あり・なしの４条件で比べる。遠隔側はオフラインの控えがなく、端末側は常に利用可能という仮定。提供者の本体更新と、利用者による権限や復元の確認を区別する。`tests/software-service.test.js` は４条件、誤答、達成と復元を検査。実際の SaaS や導入型製品の機能・料金・契約、通信以外の障害、実サービスの責任分担は評価しない。

依頼1291は [Microsoft のマイクロサービス設計](https://learn.microsoft.com/en-us/azure/architecture/microservices/)と[サービスのデータと依存関係](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/data-considerations)を参考に、１作業場と別々の２作業場について、故障なし・注文の作業場停止・共通の門の停止を比較する。両方とも共通の門を使い、分割した報告は注文側に問い合わせないという固定の仮定。`tests/service-boundaries.test.js` は６条件の正答・誤答・保存と達成を検査する。実サービスやネットワーク、一般の障害伝播、運用費用・性能・可用性、自由な設計やプログラミング能力は評価しない。

遠征1292は依頼1290の通信あり・なしと、1291の故障なし・注文側停止・共通入口停止の判定を再利用する。南村では通信断でも端末内の記録を開ける方式、受付では注文側の停止中も独立した報告を続ける構成を、各条件の試行後に選ぶ。共通入口停止の影響を最後に報告する。`tests/communications-expedition.test.js` は試験不足・不適合・方式変更による再試験・再開と報告を検査。依頼1290・1291と同じ固定前提であり、任意の製品・設計、同期・実ネットワークや実装能力は評価しない。

依頼 `guide-web-counter` の操作、検証、評価の範囲は[薬草の受付と旅のしおりをつなぐ](guide-web-counter-audit.md)を参照。

操作、検証、評価の範囲は[港の案内の見出し、見た目、操作、受付の処理を分担しよう](workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer-audit.md)を参照。

操作、検証、評価の範囲は[案内の規模に合う作り方と、どこに置くかを選ぼう](workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services-audit.md)を参照。

操作、検証、評価の範囲は[同じ案内の部品で、東と西の時刻を表示しよう](workshop-reuse-a-web-component-with-two-timetable-api-responses-audit.md)を参照。

操作、検証、評価の範囲は[離れた窓口でも同じ台帳を使うか、各窓口に道具を置くか考えよう](workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool-audit.md)を参照。

操作、検証、評価の範囲は[形が似た見出しやボタンを、読み上げとキーボードでも使えるようにしよう](workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice-audit.md)を参照。

操作、検証、評価の範囲は[港の案内の文字、操作の名前、キーボードでの動きを点検しよう](workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names-audit.md)を参照。

操作、検証、評価の範囲は[公開する時刻と、本人だけが使う予約の内容を分けよう](workshop-keep-public-schedules-separate-from-private-web-booking-records-audit.md)を参照。

操作、検証、評価の範囲は[旅人が案内所でできることを、試せる約束にしよう](workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements-audit.md)を参照。

操作、検証、評価の範囲は[旅人が増える時間に、受付の数と費用を見積もろう](workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush-audit.md)を参照。

操作、検証、評価の範囲は[予約の記録がどこに残り、誰がどこから見られるかを追おう](workshop-trace-data-residency-access-and-deletion-through-web-service-copies-audit.md)を参照。

操作、検証、評価の範囲は[時刻と予約を別々に動かし、一方が止まっても時刻を見られるようにしよう](workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation-audit.md)を参照。

操作、検証、評価の範囲は[現在の時刻を読む仕事と、後から知らせを配る仕事を分けよう](workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work-audit.md)を参照。

操作、検証、評価の範囲は[便と予約を結びつける台帳と、一枚で取り出す知らせを比べよう](workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service-audit.md)を参照。
