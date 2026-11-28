# HCI-Design：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.179–181。[既存の調査](hci-design.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。親子の両方を記録し、集計時の重複に注意する。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 試作の技法と道具 | 部分 | 低忠実度・迅速・使い捨て・粒度は子を参照。実際の試作は未評価。 |
| 1a | CS Core | 低忠実度の試作 | 検証済み | 紙で作った二案の文と配置・判断を操作して比較 |
| 1b | CS Core | 迅速な試作 | 検証済み | 短時間で作り替えられる論点と別の試作が必要な部分を選択 |
| 1c | CS Core | 使い捨ての試作 | 検証済み | 通信を仮に再現する使い捨て模型と記録・要件の扱いを選ぶ |
| 1d | CS Core | 試作の粒度 | 検証済み | 外見、範囲の広さ、動く処理の深さを比較 |
| 2 | CS Core | 設計パターン | 部分 | 反復・ユニバーサル・インタラクション設計は子を参照。実践全般は未評価。 |
| 2a | CS Core | 反復設計 | 検証済み | 利用の目的、変更、操作での観察と次の改修をつなぐ |
| 2b | CS Core | ユニバーサルデザイン | 検証済み | 一回で操作する代替、同等の情報、異なる条件での検査を選択 |
| 2c | CS Core | インタラクション設計 | 検証済み | 動作・状態・フィードバック・回復を用件に合わせて選択 |
| 3 | CS Core | 設計上の制約 | 部分 | プラットフォーム・端末・資源とトレードオフは子を参照。一般の設計判断は未評価。 |
| 3a | CS Core | プラットフォームの制約 | 検証済み | 初回・再訪の保存、接続と機能の違いを識別 |
| 3b | CS Core | 端末の制約 | 検証済み | 携帯用と据え置き、画面や入力に合わせた配置と同じ用件を確認 |
| 3c | CS Core | 資源の制約 | 検証済み | 仮の予算・人手の変化で可能な案と再検証を選ぶ |
| 3d | CS Core | 使いやすさ・安全性・プライバシーの均衡 | 検証済み | 更新と夜の安全、端末の登録と記録の必要性を比較 |
| 4 | KA Core | 設計パターンと指針 | 部分 | アーキテクチャ・複数プラットフォーム・同期は子を参照。一部未照合。 |
| 4a | KA Core | ソフトウェアアーキテクチャのパターン | 検証済み | MVC の役割、一体型との費用と状態の整合を比較 |
| 4b | KA Core | 複数プラットフォーム向け設計 | 検証済み | 幅の異なる実際のレイアウト、文の順序と同じ用件、機能不足の代替を検証 |
| 4c | KA Core | 同期に関する設計 | 検証済み | ２地点の版と確認応答、非同期の状態表示と衝突を扱う |
| 5 | KA Core | 設計過程 | 部分 | 参加型・共同設計・ダブルダイヤモンドと発散収束は子を参照。実際の共同設計は未評価。 |
| 5a | KA Core | 参加型設計 | 検証済み | 当初の課題、評価や選択の判断から当事者が参加する案を選択 |
| 5b | KA Core | 共同設計 | 検証済み | 複数の使い手が違う理由を持ち寄り、案の作成と比較を行う方法を選ぶ |
| 5c | KA Core | ダブルダイヤモンド | 検証済み | 発見・定義・開発・実施の根拠と反復を判断 |
| 5d | KA Core | 発散と収束 | 検証済み | 課題と解決の両方で選択肢を広げ、証拠に基づき絞る |
| 6 | KA Core | インタラクション技法 | 部分 | 入出力・GUI・コントローラ・触覚・ハードウェア・エラー処理は子を参照。一部未照合。 |
| 6a | KA Core | 入出力の方法 | 検証済み | 音声、文字、鍵盤、GUIの異なる入力と出力を比較 |
| 6b | KA Core | GUI | 検証済み | 操作、表示、状態、選び直しの関係を選択 |
| 6c | KA Core | コントローラ | 検証済み | 左右と動作の対応、入力から結果の確認を選択 |
| 6d | KA Core | 触覚 | 検証済み | 振動の合図と、振動不能・使いづらさに対応する別の出力を区別 |
| 6e | KA Core | ハードウェア設計 | 検証済み | 入力部品、制御部と異なる出力のはたらき・試験を分類 |
| 6f | KA Core | エラー処理 | 検証済み | 場所と意図の確認、未送信の表示、取り消しと訂正の範囲を比較 |
| 7 | KA Core | 視覚 UI 設計 | 部分 | 色・配置・ゲシュタルト原則は子を参照。一般の視覚設計は未評価。 |
| 7a | KA Core | 色 | 検証済み | 背景と２色の比を計算し、状態を伝える色以外の表示と区別 |
| 7b | KA Core | 配置 | 検証済み | 閉鎖・迂回先を見出しと同じ場所と順で示す |
| 7c | KA Core | ゲシュタルト原則 | 検証済み | 近接と共通領域によるまとまり方を比較 |
| 8 | Non-core | 没入環境 | 部分 | XR と空間音響は子を参照。実際の没入環境は未評価。 |
| 8a | Non-core | XR | 検証済み | 仮想環境、現実への重ね合わせ、空間に配置して操作する特徴を比較 |
| 8b | Non-core | 空間音響 | 検証済み | 実際の Web Audio の２チャンネルでピークを検証し、左右と他の空間情報を区別 |
| 9 | Non-core | ３D 印刷と製作 | 検証済み | 実際に検証したCADの寸法と層の数、積層・切削・組立の制約を選択 |
| 10 | Non-core | 非同期インタラクション | 検証済み | 下書き、送信保留、確認済みと結果が届く時点を区別 |
| 11 | Non-core | 創造性を支援する道具 | 検証済み | 升目で試す、案を保つ、元に戻す、比較を行う |
| 12 | Non-core | 音声 UI | 検証済み | 固定された認識候補から確認、訂正、取消、別の入力を選択 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 指定された対話方法に合わせてシステム設計を提案 | ゲーム内の代替評価を検証済み | 一押しとキーボードの指定条件から設計候補と確認を選ぶ |
| 2 | CS Core | 利用者理解・開発・評価・反映を含む反復過程 | ゲーム内の代替評価を検証済み | 声と目的から増分を作り試し、別の条件での次の反復を選ぶ |
| 2a | CS Core | 反復過程：利用者を理解 | ゲーム内の代替評価を検証済み | 旅人の目的、手荷物と入口での行動から必要を選ぶ |
| 2b | CS Core | 反復過程：増分を開発 | ゲーム内の代替評価を検証済み | 試作結果から次の増分の表示と状態条件を選ぶ |
| 2c | CS Core | 反復過程：増分を評価 | ゲーム内の代替評価を検証済み | 操作を誘導しない同一の目的で変更を試す計画を選ぶ |
| 2d | CS Core | 反復過程：結果を次の反復に反映 | ゲーム内の代替評価を検証済み | 昼の所見から暗い条件の改修と再評価を選ぶ |
| 3 | CS Core | 制約変更とトレードオフの影響を説明 | ゲーム内の代替評価を検証済み | 十枚から七枚へ変え、残る危険と優先を選ぶ |
| 4 | KA Core | 目的に照らしてアーキテクチャ設計を評価 | ゲーム内の代替評価を検証済み | 表示三回の変更という目標で二構成を比較し、整合の試験を選ぶ |
| 5 | KA Core | 分散環境の同期と利用体験の課題を特定 | ゲーム内の代替評価を検証済み | 遅延と競合で別の状態を読む場面を選び、次の確認を決める |
| 6 | KA Core | 入力方法のプライバシー影響を比較 | ゲーム内の代替評価を検証済み | 場所と処理による声、ボタンと画面の共有範囲を区別 |
| 7 | KA Core | 視覚設計原則に基づく根拠を説明 | ゲーム内の代替評価を検証済み | 計算した比、情報のまとまり、視覚以外の構造から改善案を選ぶ |
| 8 | Non-core | VR・AR・MR のプライバシー影響を評価 | ゲーム内の代替評価を検証済み | ３案でセンサー、共有、保存、周囲、停止と代替を比較 |

依頼1030は [MDN のサービスワーカー](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)と[キャッシュの説明](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching)を参考に、通信だけの取得と、HTTPS・対応ブラウザーで準備済みの素材を通信なしに返す設計を比較する。再訪時は準備が成功し保存が残ると仮定し、初訪問では保存が空とする。`tests/platform-offline.test.js` で２設計×３場面、復元と達成条件を検査。通常の HTTP キャッシュ、保存削除、実ブラウザーの動作、更新・送信や一般のプラットフォーム制約は評価しない。

依頼92は入力係・記録係・表示係の MVC の一例として、２回の更新を操作し、記録後に札が更新されるまで古い値が残ることを確かめる。[MDN の MVC の説明](https://developer.mozilla.org/ja/docs/Glossary/MVC)を参照。`tests/mvc-lantern.test.js` は順序・２回の更新・復元を検査し、公開版390pxで操作と再入場後の記録を確認した。固定模型であり、一般のアーキテクチャ設計、複数案の比較やプロジェクト目標に照らした評価は扱わない。

依頼92は変更なし・３回変更という２つの展示計画について、一体型の初期１点・変更３点、係を分けた案の初期３点・変更１点という架空の作業点を比較する。これは固定条件での算術であり、実際の費用・安全性・保守性やすべての設計選択を予測しない。役割を分ける設計の背景：[MDN の MVC](https://developer.mozilla.org/en-US/docs/Glossary/MVC)、[Microsoft のアーキテクチャのトレードオフ](https://learn.microsoft.com/azure/architecture/guide/architecture-styles)。`tests/mvc-lantern.test.js` は算術・復元・不正記録を検査する。

依頼1030の追加模型は地図表示機能の有無と、機能だけに頼る・文字案内を用意する２設計を比較する。対応確認と代替の考え方は [MDN の段階的な機能強化](https://developer.mozilla.org/en-US/docs/Glossary/Progressive_Enhancement)を参照。対応の有無は架空であり、実際の API 検出・地図や文字の同等性・実端末やアクセシビリティは評価しない。`tests/platform-offline.test.js` で４条件と記録を検査する。

依頼1298の操作器の追加模型は、西端で右ボタンを押し、通常・入替の方向割当と、振動機能の有無、振動のみ・文字併用を比較する。実際の操作器や振動を使用せず、表示結果は固定の仮定である。端末・ブラウザー・操作器によって機能が異なることは [MDN Gamepad](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad) を参照。実機、利用者の感覚、規格適合と一般のハプティクスは未評価。`tests/gesture-map.test.js` は割当・通知と記録を検査する。

依頼1298の部品模型は、光センサーまたは押しボタン、制御部、灯りまたは音の出力を選ぶ。暗い値は０に固定し、電源と配線は仮定。ボタンと LED を扱う実例は [Arduino のボタンの解説](https://docs.arduino.cc/built-in-examples/digital/Button)を参照。実物の配線、電流、抵抗、安全性、利用者による試用や一般のハードウェア設計は評価しない。`tests/gesture-map.test.js` は模型の信号と保存を検査する。

依頼933の追加模型は地図上の左・正面・右と見張りの正面・後ろの６条件を左右のステレオ出力に変換する。正面は同じ、左右端は片側だけと仮定し、任意の操作で600 Hz を StereoPannerNode で再生し文字でも結果を示す。出力と知覚は異なり、実機や人による聞こえ方、距離・反射・前後上下・HRTF は評価しない。参考：[MDN StereoPannerNode](https://developer.mozilla.org/en-US/docs/Web/API/StereoPannerNode) と [MDN 空間音響](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Web_audio_spatialization_basics)。`tests/light-sonification.test.js` は６条件・記録・panner 接続と未対応時のエラーを検査する。

依頼826は３×３の升目を操作し、直前の変更の取り消し、２案の保存・比較・再開を試す。形の正解や創造性は判定せず、利用者の発想・創作過程や実際の道具の効果を評価しない。案の探索や履歴を支える考え方は [Shneiderman の創作支援の研究](https://www.cs.umd.edu/~ben/papers/Shneiderman2007Creativity.pdf)を参照。`tests/prototype-fidelity.test.js` は編集、保存、取り消し、旧記録の移行を検査する。

操作、検証、評価の範囲は[道案内を作り込む前に、二枚の紙で道を選んでもらおう](workshop-try-two-paper-notices-before-building-a-routing-tool-audit.md)を参照。

操作、検証、評価の範囲は[何を動かす試作にするか決め、使い終えた部分を手放そう](workshop-choose-what-to-build-and-discard-after-a-notice-prototype-audit.md)を参照。

操作、検証、評価の範囲は[道を選んでもらい、迷ったところを次の案に反映しよう](workshop-repeat-a-route-sign-design-after-observing-its-use-audit.md)を参照。

操作、検証、評価の範囲は[一回の操作で、今使える道を確かめられるようにしよう](workshop-make-a-notice-usable-with-one-action-and-clear-feedback-audit.md)を参照。

操作、検証、評価の範囲は[小さな水晶と広場の端末で、地図をどう見せるか決めよう](workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal-audit.md)を参照。

操作、検証、評価の範囲は[案内の予算が変わったとき、使いやすさと安全を両立できる案を選ぼう](workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice-audit.md)を参照。

操作、検証、評価の範囲は[一つの灯りの記録を、二種類の案内に表示できる構成を選ぼう](workshop-choose-an-architecture-for-two-views-of-a-lantern-register-audit.md)を参照。

操作、検証、評価の範囲は[地図の案内を、狭い画面と広い画面で読みやすく並べよう](workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts-audit.md)を参照。

操作、検証、評価の範囲は[まだ送っていない案内と、二つの村で確認できた案内を分けよう](workshop-keep-a-pending-notice-distinct-from-a-synced-route-update-audit.md)を参照。

操作、検証、評価の範囲は[いつも案内を使う人と、問題と改善案を一緒に決めよう](workshop-let-travelers-co-design-a-notice-and-share-decisions-audit.md)を参照。

操作、検証、評価の範囲は[困りごとを広く集め、試した案から次の工夫を絞り込もう](workshop-widen-and-narrow-the-design-questions-in-a-double-diamond-audit.md)を参照。

操作、検証、評価の範囲は[声、ボタン、画面で道を選ぶとき、周りに何が伝わるかを比べよう](workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter-audit.md)を参照。

操作、検証、評価の範囲は[押す、判断する、知らせる部品を分けて、返事を選ぼう](workshop-design-a-controller-and-redundant-feedback-for-a-guide-device-audit.md)を参照。

操作、検証、評価の範囲は[間違った門の案内を直し、何を取り消したか分かるようにしよう](workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo-audit.md)を参照。

操作、検証、評価の範囲は[文字の読みやすさを測り、関係のある札を近くに置こう](workshop-check-text-contrast-and-group-related-parts-of-a-route-notice-audit.md)を参照。

操作、検証、評価の範囲は[VR・AR・MRの展示で、周りの空間がどこまで記録されるか調べよう](workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality-audit.md)を参照。

操作、検証、評価の範囲は[音を左右に振り、二つの出力の大きさを比べよう](workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues-audit.md)を参照。

操作、検証、評価の範囲は[卓上の模型を作るとき、積む、削る、組み立てる方法を比べよう](workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part-audit.md)を参照。

操作、検証、評価の範囲は[二つの模様を試し、前の案を残したまま変更を取り消そう](workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring-audit.md)を参照。

操作、検証、評価の範囲は[声の頼みごとが二通りに聞こえたとき、行き先を確かめよう](workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback-audit.md)を参照。
