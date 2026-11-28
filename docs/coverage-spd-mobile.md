# SPD-Mobile：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.303–304。[既存調査](spd-mobile.md)と照合。子項目を記す行は集計時に親と重複させない。固定例は実端末・実アプリの実装や評価を証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | KA Core | モバイルの言語 | 検証済み | Kotlin、Swiftなどの言語で書く処理と、各OSのUI・センサーAPIへの接続を比較 |
| 1b | KA Core | 開発環境 | 検証済み | SDK、ビルド、エミュレーター・シミュレーターと実機の確認範囲を比較 |
| 2a | KA Core | UI の制約 | 検証済み | 狭い画面、文字の拡大、触れる範囲、通知や途中の画面を考えて操作を選ぶ |
| 2b | KA Core | セキュリティの制約 | 検証済み | OSの最小権限と必要な場面での説明、拒否・取消、端末に残す情報と通信の保護を選ぶ |
| 3a | KA Core | API によるデータへのアクセス | 検証済み | 地域・次ページの手がかり・状態を使って、必要な範囲の時刻だけを受け取る |
| 3b | KA Core | モバイル向け API 設計上の注意 | 検証済み | 小さな応答、カーソル・互換性、失敗や書込みの再送を区別 |
| 3c | KA Core | ネットワークと Web インターフェース | 検証済み | HTTPの成功・失敗、タイムアウトとオフライン、保存した時点を読み分ける |
| 4a | Non-core | ネイティブとクロスプラットフォーム | 検証済み | 言語と開発の共有、固有API接続、更新・配布や操作差、試験範囲を比較 |
| 4b | Non-core | モバイルの設計パターン | 検証済み | 表示と状態、データの窓口、端末に保つ記録、未確定操作の復帰を分ける |
| 5a | Non-core | レスポンシブ UI | 検証済み | 幅と文字の拡大で一列・複数列を切り替え、読める順と操作を維持 |
| 5b | Non-core | 端末の多様性と移動 | 検証済み | 端末名によらず利用可能な領域、入力方法・画面形状、通信と復帰を確認 |
| 5c | Non-core | モバイルと Web の利用体験の違い | 検証済み | アプリとWebの通知・共有・オフライン・復帰の違いを、採用した構成と権限で比較 |
| 5d | Non-core | 電力と性能のトレードオフ | 検証済み | 一件ごとと10件のまとめ送信のエネルギーを比較し、警報の時間制約と計測の限界を判断 |
| 6a | Non-core | 位置情報を使うアプリ | 検証済み | 位置を使う許可と精度、距離の判定、近隣の選択、手動の代替を比較 |
| 6b | Non-core | センサーを使う計算 | 検証済み | 加速度・回転、軸と単位、間隔と向き、権限や機器の有無を比較 |
| 6c | Non-core | 電話と即時メッセージ | 検証済み | OSが表示する通話の選択、宛先、文の保留・受理・到達と未確認を区別 |
| 6d | Non-core | 拡張現実 | 検証済み | カメラと動きから姿勢を推定し、現地に結びつけた位置、照明・追跡低下と代替を比較 |
| 7 | Non-core | 仕様と試験 | 検証済み | OS版、窓の幅、権限、通信、画面回転・再開と、単体・端末の試験を対応づける |
| 8a | Non-core | 同期処理との違い | 検証済み | 結果を待つ間に操作を続けられること、返事の順が依頼の順と違うことを比較 |
| 8b | Non-core | コールバックによる成功処理 | 検証済み | 現在の依頼番号に対応する成功だけを表示し、古い返事を無視 |
| 8c | Non-core | 非同期エラー | 検証済み | 現在の失敗を区別し、以前の失敗や閉じた画面の応答では状態を変えない |
| 8d | Non-core | 非同期コードの試験 | 検証済み | 順番と成功・失敗を制御した試験で結果を確認し、固定の待ちや実通信への依存を避ける |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | モバイルと汎用プログラミングの比較 | ゲーム内の代替評価を検証済み | 同じ計算を試す単体試験と、権限・画面のライフサイクル・センサーを使う端末での試験を選ぶ |
| 2 | KA Core | 位置と API を使うアプリ | ゲーム内の代替評価を検証済み | 指定の精度と許可で港の候補を決定し、港の識別子をAPIに渡す構成と失敗時の表示を選ぶ |
| 3 | KA Core | センサーデータの遠隔記録 | ゲーム内の代替評価を検証済み | 架空の計測を収集・保管し、遠隔の受付へ組として送り、受理と再送重複を区別 |
| 4 | KA Core | 電話・メッセージアプリ | ゲーム内の代替評価を検証済み | 明示的な通話確認と、メッセージの識別子・受理・到達・再送の模型を組む |
| 5 | KA Core | ネイティブと共通開発の長短 | ゲーム内の代替評価を検証済み | 時刻の説明と固有の通知について、共有する部品、プラットフォーム差、確認する費用を比較 |

354の再送は固定された受付の重複抑止を仮定し、実 API や認証は扱わない。393・394は実位置・実端末・利用者の評価ではない。根拠と前提は[既存調査](spd-mobile.md)、[社会・倫理の調査](spd-sep.md)、`tests/mobile-retry.test.js`、`tests/mobile-location.test.js`、`tests/touch-targets.test.js` を参照。

依頼1321は [MDN の非同期処理とコールバック](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing) を参考に、架空の２要求について返事の到着と処理を分け、古い成功・失敗の上書きと依頼番号の確認を比較する。画面処理が待つ模型と待機中に操作を受ける模型も比較するが、非同期なら常に快適・別スレッドと主張しない。`tests/mobile-callback-race.test.js` は成功・失敗と２方式の８通り、段階・保存を検査。実端末、実 API・コールバック実装やコードの試験は評価しない。

依頼1322は [Node.js のテストランナー](https://nodejs.org/api/test.html) と [MDN の Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/then) を参考に、1321と同じ８条件で手動完了する練習用 Promise の成功・失敗を制御し、処理の完了を待って期待表示と比較する。`tests/mobile-async-harness.test.js` は実際の Promise による８結果を独立期待値・1321の模型と照合し、期待表示と保存を検査する。実端末や実通信、任意の例外・競合のテストは評価しない。

依頼1323は [Android の位置権限](https://developer.android.com/develop/sensors-and-location/location/permissions) と [拒否時の対応](https://developer.android.com/training/permissions/requesting) を参考に、架空の許可・固定位置・手動代替を操作する。取得中に許可が変わっても結果が届くという模型で、使う前の再確認を示す。実 OS の全挙動を再現せず、詳しい位置からおおよその位置に変更時のプロセス再起動等も画面に明記。`tests/mobile-permission-journey.test.js` は開始時と返事時の６組合せ、拒否・代替と保存を検査。実位置・端末・個人情報の削除は評価しない。

依頼1324は [Android のオフライン時の書込み](https://developer.android.com/topic/architecture/data-layer/offline-first) と [センサーの概要](https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview) を参考に、２つの架空の温度・時刻・番号を保存し、圏外・通信回復・初回の返事喪失・同一番号の再送を模型で操作する。`tests/mobile-sensor-queue.test.js` は送信順２通り、重複抑止と保存を検査。実センサー・ネットワーク・サーバー、全失敗や耐障害性は評価しない。

依頼1325は [Android の Kotlin Multiplatform 事例](https://developer.android.com/codelabs/kmp-get-started) と [環境の準備](https://developer.android.com/kotlin/multiplatform/setup) を参考に、共通の計算と端末ごとの画面を組み合わせる方式、および端末ごとに別々に作る方式を三つの固定条件で比較する。共通化の可否や費用は前提次第であり、実機・実開発・性能・費用の評価ではない。`tests/mobile-platform-choice.test.js` は各条件の正誤と保存状態を検査する。

依頼1326は [MDN のレスポンシブデザイン](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design) と [グリッドのアクセシビリティ](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Accessibility) を参考に、２幅と２配置ではみ出しを予測し、文字拡大や操作順も考える。札幅280・間隔16・２列に必要な幅576は教材固有の条件で、実端末や利用者全般の評価ではない。`tests/responsive-notice.test.js` で４組合せと途中記録を検査する。

依頼1327は [Signal の送信・配達・既読表示](https://support.signal.org/hc/en-us/articles/360007320751-How-do-I-know-if-my-message-was-delivered-or-read) と [Firebase の受付と配達](https://firebase.google.com/docs/cloud-messaging/customize-messages/setting-message-lifespan) を参考に、架空の伝言の保留・受付・配達・既読通知の有無を操作する。通知の設定と表示は模型の仮定であり、実通信・電話・通知の遅延や暗号化は扱わない。`tests/mobile-message-journey.test.js` は段階の順序、通知の有無、途中記録を検査する。

依頼1328は [Android の UI 状態の保存](https://developer.android.com/topic/libraries/architecture/saving-states) と [UI 層](https://developer.android.com/topic/architecture/ui-layer) を参考に、画面内、画面外のメモリー、復元用の保存という３つの模型で画面の再生成とプロセス終了を比較する。表示内状態を自動保存しない案や、保存が利用可能な復元は模型の仮定であり、実端末・実アプリの実装や永続保存を評価しない。`tests/mobile-state-holder.test.js` で６条件と保存状態を検査する。

依頼1329は [MDN の Web アプリのインストール](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) と [キャッシュ](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching) を参考に、URL から開く Web 版と地図を同梱する端末向け版の固定例を操作する。導入や圏外利用は方式名だけで決まらず、設計と環境に依存する。実端末や実通信、全機能の比較ではない。`tests/mobile-web-access.test.js` は導入と保存の条件および途中記録を検査する。

依頼1325の工房では Android 向けに Kotlin・Android Studio、iOS 向けに Swift・Xcode を指定する２例について、ビルド、仮想端末と実機確認の計画を進める。これは指定に沿う模型で、他の言語や道具を排除しない。実コードの作成・実環境の起動・実機試験は行わず、元の依頼の達成条件には含めない。参考：[Android Studio](https://developer.android.com/studio/)、[Apple の iOS 開発](https://developer.apple.com/ios/get-started/)。

依頼1325の仮想入力では、架空の値０・９・10・12と閾値10で「暗い」「明るい」を予想し、境界の直前と境界自体を比較する。実照度や実端末、エミュレーターを使わない。実際の仮想センサーは入力を模擬できるが、実センサーの精度や実環境はこの模型から評価できない。参考：[Android のセンサーと仮想入力](https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview)。元の依頼の達成条件には含めない。

依頼1325の比較では、同じ経路計算の共通性と、携帯端末の例における中断・位置の拒否への対応を３つの固定状況で選ぶ。中断や権限はモバイル固有とは限らず、ほかのプログラムにも同様の課題がある。携帯・据置の両模型で終了と再起動を起こし、メモリーのみと保存済みの復元も比較する。保存の成功と再読込みを仮定し、書込み失敗や実 OS の全挙動は扱わない。実端末や自由な比較説明は評価しない。元の依頼の達成条件には含めない。参考：[Android の画面の状態](https://developer.android.com/guide/components/activities/activity-lifecycle)、[権限の要求と拒否](https://developer.android.com/training/permissions/requesting)。

依頼393の地区窓口では、許可された模擬位置または手動地区から地区名を選び、架空の窓口に送り、固定された配達予定を受け取る。許可拒否と圏外、503 のエラー応答も比較する。実際の位置・通信・API・サーバーは使わず、取得精度、認証、保存・共有や多様なエラーは評価しない。元の依頼の達成条件には含めない。参考：[Android の位置許可](https://developer.android.com/develop/sensors-and-location/location/permissions)、[MDN の通信と応答](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)。

操作、検証、評価の範囲は[持ち歩く案内を作る言語と、動きを確かめる道具を選ぼう](workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app-audit.md)を参照。

操作、検証、評価の範囲は[小さな案内を片手で使い、必要な場合だけ端末の情報を使おう](workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions-audit.md)を参照。

操作、検証、評価の範囲は[通信が切れやすい場所でも、必要な分だけ時刻を取り出そう](workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection-audit.md)を参照。

操作、検証、評価の範囲は[共通に作る部分と、端末ごとに作る部分を選ぼう](workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work-audit.md)を参照。

操作、検証、評価の範囲は[端末を閉じて開き直しても、確認した時刻と途中の操作を区別しよう](workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice-audit.md)を参照。

操作、検証、評価の範囲は[狭い画面でも広い画面でも、時刻と次の操作を見つけられるようにしよう](workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use-audit.md)を参照。

操作、検証、評価の範囲は[普段の記録をまとめて送り、急ぐ知らせはすぐに届けよう](workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline-audit.md)を参照。

操作、検証、評価の範囲は[位置がはっきりしない時は、近くの港を候補から選ぼう](workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api-audit.md)を参照。

操作、検証、評価の範囲は[揺れの記録を集め、通信が戻っても同じ組を二度数えないようにしよう](workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once-audit.md)を参照。

操作、検証、評価の範囲は[電話をかける操作と、文が届いたかを確かめる操作を分けよう](workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device-audit.md)を参照。

操作、検証、評価の範囲は[画面に重ねた道しるべがずれたら、ふつうの案内に切り替えよう](workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide-audit.md)を参照。

操作、検証、評価の範囲は[画面を回し、閉じて開き直しても、同じ案内が使えるか点検しよう](workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart-audit.md)を参照。

操作、検証、評価の範囲は[答えが順不同で戻っても、今選んだ港の案内だけを出そう](workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close-audit.md)を参照。
