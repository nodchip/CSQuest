# GIT-Interaction：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.162–163。[既存の調査](git-interaction.md)と実装を照合。[追跡方法](coverage-status.md)の「未照合」は未実装を意味しない。親子の両方を記録し、集計時の重複に注意する。ゲーム内の模型は、実際のアプリ開発や実機・支援技術での評価を証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応と限界 |
|---|---|---|---|---|
| 1 | KA Core | イベント駆動プログラミング | 部分 | マウス・キーボード・音声・センサー・メッセージ・ネットワークは子を参照。音声入力は未照合。 |
| 1a | KA Core | マウス・タッチのイベント | 検証済み | pointerdown、pointerup、pointercancel、異なるポインターの識別を試作で操作する |
| 1b | KA Core | キーボードのイベント | 検証済み | キー名、繰り返しとフォーカス、クリックと同じ状態変更を操作して比較する |
| 1c | KA Core | 音声入力 | 検証済み | 部分・最終結果、確信度の扱い、取消し、許可拒否と代替の状態を選ぶ |
| 1d | KA Core | センサー | 検証済み | 合成した光の値を非同期で送り、点灯と消灯の閾値を区別 |
| 1e | KA Core | メッセージ通信 | 検証済み | MessageChannelを使う部品間の非同期通知と順番の扱いを操作 |
| 1f | KA Core | ネットワークイベント | 検証済み | HTTPでの失敗、通信失敗、成功した応答の内容確認を区別 |
| 2 | KA Core | 単一チャネルの GUI | 部分 | 窓・アイコン・メニュー・ポインティングは子を参照。実利用者と一般の設計は未評価。 |
| 2a | KA Core | ウィンドウ | 検証済み | 作業窓・確認窓の状態と操作範囲、閉じた後の戻り位置を選ぶ |
| 2b | KA Core | アイコン | 検証済み | 絵とラベル、読み上げ名、飾りを役割と操作の意味で区別する |
| 2c | KA Core | メニュー | 検証済み | 命令用の複合メニューとリンクの一覧を分け、開閉・項目移動・戻り先を選ぶ |
| 2d | KA Core | ポインティングデバイス | 検証済み | 指とマウスの指定の違い、押せる範囲とポインター以外の経路を評価する |
| 3 | KA Core | アクセシビリティ | 検証済み | キーとポインター、読み上げ名と選択状態、色に頼らないエラーと再操作の組を判断する |
| 4 | Non-core | ジェスチャーのインターフェース | 部分 | タッチ操作の固定例は子を参照。手・身体の操作は未照合。 |
| 4a | Non-core | タッチ画面のジェスチャー | 検証済み | タップ、横方向、端からの戻る動き、拡大と札切り替えの関係を判断する |
| 4b | Non-core | 手・身体のジェスチャー | 検証済み | 相対位置、確信度、継続時間、解除の条件を判断する |
| 5 | Non-core | 触覚インターフェース | 部分 | 操作器の振動は模型に限る。グローブ・外骨格は未照合。 |
| 5a | Non-core | 触覚機器の外部駆動装置 | 検証済み | 持ち手や外部の駆動装置から伝わる振動とその用途を選択 |
| 5b | Non-core | 触覚グローブ | 検証済み | 指ごとの局所的な接触や振動を返す設計を比較 |
| 5c | Non-core | 外骨格 | 検証済み | 関節に働く力と振動の合図を区別し、用途と対応づける |
| 6 | Non-core | 複数モダリティのインターフェース | 検証済み | ポインターと発話の時刻・対象を結び付け、食い違いに対する確認と別の入力を選ぶ |
| 7 | Non-core | 頭部装着型インターフェース | 未照合 | 脳と計算機、視線追跡、AR 眼鏡は子を参照。いずれも未照合。 |
| 7a | Non-core | 脳と計算機のインターフェース | 検証済み | EEGと多電極アレイを使う研究例の観測範囲、雑音、固定課題での推定と確認を区別する |
| 7b | Non-core | 視線追跡付きヘッドセット | 検証済み | 候補・確定・追跡消失を分け、見る動きと操作の意図を区別する |
| 7c | Non-core | AR 眼鏡 | 検証済み | 位置合わせと表示の失効、光・視野、別の表示で同じ情報を取る条件を比較する |
| 8 | Non-core | 自然言語インターフェース | 検証済み | 発話の意図・値・会話の文脈と確認を組み立て、複数粒度の正解率を計算する |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | マウス・キーボードに反応するゲームを作る | ゲーム内の代替評価を検証済み | ボタンと矢印を盤面の共通移動へつなぐ判断を選び、実際の小ゲームで境界を確認する |
| 2 | KA Core | タッチに反応するアプリを作る | ゲーム内の代替評価を検証済み | 実際に動く札の試作で横・縦、閾値、端、取消し、単一のボタンの代替を選ぶ |
| 3 | KA Core | 異なるイベントに応じるアプリを設計・作成する | ゲーム内の代替評価を検証済み | 種類・順番・状態に合わせて三種類の処理の条件を組み立てる |
| 4 | Non-core | 複数プラットフォームのタッチ操作の一貫性を評価 | ゲーム内の代替評価を検証済み | 同じ距離を二つの閾値で比較し、実端末で端・中央と設定を変える検査を計画する |
| 5 | Non-core | 触覚フィードバックのアプリを設計・作成 | ゲーム内の代替評価を検証済み | 確定時の出力、停止、非対応時の文字情報、同じ作業へ進む条件を選ぶ |
| 6 | Non-core | ジェスチャーで制御するプログラムを作る | ゲーム内の代替評価を検証済み | 六つの標本を実際の状態更新で読み、一回だけの合図と誤りの評価を組み立てる |

351 の click は特定のポインターだけに限定されない。依頼と試験の前提は[既存の調査](git-interaction.md)を参照。427 は選択した手段が使えると仮定する模型であり、実際の音声認識や利用者ごとの能力を評価しない。

依頼1213は [MDN の Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)を参考に、同一サイトの固定 JSON を取得して応答の状態・内容を確認し、対応する灯りを変える。失敗・取消しは受信済みにしない。`tests/network-event-lantern.test.js` は固定ファイルと内容検証・振り分け・復元を検査し、通信成功と失敗はブラウザで検査する。双方向通信・任意サーバーや実アプリの作成は未評価。

依頼1297は窓の終了後の戻り先、絵に併記する文字、キーボードで操作できる一覧について各２案を比較する。比較の結果は記述された固定模型。加えて実際の HTML ダイアログと開閉式一覧を操作できる。開閉式一覧と矢印キーで項目を移るアプリ型メニューは区別する。実アプリの作成、支援技術・実利用者による評価や適合性は評価しない。参考：[W3C メニューボタン](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)、[W3C モーダルダイアログ](https://www.w3.org/WAI/WCAG22/Techniques/html/H102)、[W3C ラベルと名前](https://www.w3.org/WAI/WCAG21/Understanding/label-in-name)。

依頼1298は水平移動の距離と方向で地図を操作し、同じ機能を押しボタンでも利用できる。60 CSS ピクセルの移動を40・80の２つの仮想的な閾値で比較し、選んだ閾値を実際の地図操作にも適用する。横と斜め、同じ量の縦横移動の判定も試せる。`tests/gesture-map.test.js` は境界値と保存を検査し、ブラウザではマウス・キーボードと模擬タッチ・取消しを確認した。模擬ピンチでは拡大し、地図は移動しないことを確認した。実機でのタッチ検証、実際の複数プラットフォームの比較、支援技術や利用者評価は未実施。参考：[W3C ポインタージェスチャー](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html)、[MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)、[MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)。

依頼1298の振動の比較は、地図の端で操作器が振動するかを表示上の模型で扱う。実際に駆動装置へ命令を送らず、実機の挙動や触覚フィードバックアプリを作成する能力は評価しない。[MDN の操作器](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad)を参照。`tests/gesture-map.test.js` は模型の条件を検査し、公開版390pxで振動機能の有無を確認した。

操作、検証、評価の範囲は[ボタンと矢印キーで駒を同じ旗まで運ぼう](workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys-audit.md)を参照。

操作、検証、評価の範囲は[指で地図の札をめくり、縦にはページを動かそう](workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll-audit.md)を参照。

操作、検証、評価の範囲は[名前が似た灯りを、声を聞いた直後に決めないようにしよう](workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike-audit.md)を参照。

操作、検証、評価の範囲は[光を測った部品と通信の知らせで、表示を変えよう](workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions-audit.md)を参照。

操作、検証、評価の範囲は[確認の窓を閉じたあと、元の作業に戻れるようにしよう](workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it-audit.md)を参照。

操作、検証、評価の範囲は[道具の一覧を、指でもマウスでもキーでも選べるようにしよう](workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices-audit.md)を参照。

操作、検証、評価の範囲は[何を選んだかと、どう直すかが分かる表示にしよう](workshop-make-an-error-and-its-recovery-visible-without-relying-on-color-audit.md)を参照。

操作、検証、評価の範囲は[二つの端末で、同じ身ぶりが同じ結果になるか調べよう](workshop-compare-the-same-swipe-on-two-handheld-platforms-audit.md)を参照。

操作、検証、評価の範囲は[手を上げた合図を、一回だけ受け取れるようにしよう](workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers-audit.md)を参照。

操作、検証、評価の範囲は[触れた場所や選んだ結果を、どんな感触で伝えるか決めよう](workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo-audit.md)を参照。

操作、検証、評価の範囲は[指した場所と声で言ったことを照合しよう](workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together-audit.md)を参照。

操作、検証、評価の範囲は[脳の信号から推定した選択を、本人にも確かめよう](workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal-audit.md)を参照。

操作、検証、評価の範囲は[視線で候補を見つけ、眼鏡の目印が合っているか確かめよう](workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes-audit.md)を参照。

操作、検証、評価の範囲は[本を探すことばを読み取り、借りる前に本を確かめよう](workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result-audit.md)を参照。
