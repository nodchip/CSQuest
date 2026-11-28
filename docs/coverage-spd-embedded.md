# SPD-Embedded：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.305–306。[既存調査](spd-embedded.md)と照合。子項目がある親のうち独立した内容を持つ１と５は本体を別に追跡する。他の分類見出しは子と重複して数えない。すべて KA Core。固定例は実機の開発や安全性を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1-本体 | KA Core | 組込みシステム固有の特徴の導入 | 検証済み | 機器の中の専用の仕事、入出力、時間・メモリ・電力、現地の更新条件を選ぶ |
| 1a | KA Core | リアルタイム、ソフトリアルタイム、非リアルタイム | 検証済み | 締切の失敗が許されるか、役立ち方が下がるか、決まった締切がないかを分類 |
| 1b | KA Core | メモリや期限などの資源制約 | 検証済み | 2,048バイトに対して二つのバッファ、状態、スタックの見積りと余裕を計算し、増量時を判断 |
| 2a | KA Core | GPU 技術のための API | 検証済み | 入力・出力の領域、作業の並列実行と完了確認、転送や開始の費用を比較 |
| 2b | KA Core | FPGA のための API | 検証済み | 再構成できる論理、パイプラインの遅れと処理間隔、ホストからの転送と制御を選ぶ |
| 2c | KA Core | 異なるプラットフォームをまたぐシステム | 検証済み | ホストと別の基盤でデータの型・単位・順序・時刻・失敗を明示する |
| 3a | KA Core | マイクロコントローラー | 検証済み | CPU、記憶と入出力、タイマーや内蔵の周辺機器を目的に対応 |
| 3b | KA Core | 割込みとフィードバック | 検証済み | 機器の合図で短い処理を行い、主処理で記録を読み取って出力を決める |
| 3c | KA Core | 高水準言語の割込みハンドラー | 検証済み | 合図の回数・時点を記録して返る。共有値に必要な原子性や長い処理の扱いを判断 |
| 3d | KA Core | ハード・ソフト割込みとトラップからの復帰 | 検証済み | 外の合図と命令に関係する例外、後で予約した処理、状態を保存して復帰する仕組みを比較 |
| 3e | KA Core | ハードウェア、アクチュエーター、センサーとのやりとり | 検証済み | 値を得る入出力・範囲と単位、出力と反応の確認、無効な値を分ける |
| 3f | KA Core | エネルギー効率 | 検証済み | 動作・休止の割合で平均電力を算出し、起きるときの費用と必要な観測を考慮 |
| 3g | KA Core | 緩い時間制約のコードと同期 | 検証済み | 多少変化できる記録処理と、値の受渡し・順序・決めた時点、急ぐ系統を分ける |
| 3h | KA Core | ソフトウェアアダプター | 検証済み | mVからVへ変換し、時刻と値がない状態の表現をそろえる部品を選ぶ |
| 4 | KA Core | 組込みプログラミング | 検証済み | 起動時の初期化・繰り返す状態遷移・決まった時点での観測・出力を構成 |
| 5-本体 | KA Core | ハードとソフトのリアルタイムシステムの比較 | 検証済み | 締切違反の許容とサービス価値の差、最悪時間と平均の違いで設計を選ぶ |
| 5a | KA Core | 適時性 | 検証済み | 測る時点から結果の完了までを数え、締切内かを判断 |
| 5b | KA Core | 時刻の同期とスケジューリング | 検証済み | 共通の時点、周期・締切、独立した時計のずれ、時間順の検査を選ぶ |
| 5c | KA Core | 優先順位 | 検証済み | 短い周期の固定優先で実行の順を確認し、より低い優先が待つ場合を比較 |
| 5d | KA Core | 遅延 | 検証済み | 読取り2ms・計算3ms・出力1〜4msの合計と期限を比較 |
| 5e | KA Core | 実行時間の揺らぎ | 検証済み | 起動・完了の予定と実測の差・ばらつき、期限と別の制約として扱う |
| 6 | KA Core | リアルタイム資源管理 | 検証済み | 固定バッファ・優先・実行時間、排他の待ちと優先度逆転、待ちの上限と監視を比較 |
| 7a | KA Core | 変数とメモリ位置の対応 | 検証済み | プログラムの変数・寿命と、レジスター・スタック・静的領域の候補や最適化を比較 |
| 7b | KA Core | 共有メモリ | 検証済み | 共有バッファの準備と所有、読み書きの競合、対応する同期を選択 |
| 7c | KA Core | 手動のメモリ管理 | 検証済み | 確保と解放の責任、固定プールの容量、使い終わった位置、空きがない状態を判断 |
| 7d | KA Core | ガーベジコレクション | 検証済み | 生きている値を保つ方法、回収時間とメモリ、締切の検証を比較 |
| 8 | KA Core | 安全への配慮と安全性分析 | 検証済み | 失敗の仕方・起こり得る影響・発見・軽減を、別の停止や安全な状態と関連づける |
| 9 | KA Core | センサーとアクチュエーター | 検証済み | 明るさの観測とLEDの出力、二つの境目と調整を実際の模型で確認 |
| 10 | KA Core | 分析と検証 | 検証済み | 数値の範囲と期限、反例の探索、観測・検証したモデルの範囲を判断 |
| 11 | KA Core | アプリケーション設計 | 検証済み | 役割と利用場面、時計と設定の状態、電力、操作と確認、異常からの復旧を設計 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | 指定プラットフォーム向けの小さな組込みシステムの設計・実装 | ゲーム内の代替評価を検証済み | UNO向けの起動と状態の部品を選び、実Arduinoビルドで使う容量とホストでの状態を確認 |
| 2 | KA Core | 組込みシステム固有の特徴の説明 | ゲーム内の代替評価を検証済み | 汎用の集計と機器に組み込む時計・制御で、目的と資源、入出力、時間の前提を比較 |
| 3 | KA Core | センサー・アクチュエーターとの接続 | ゲーム内の代替評価を検証済み | 観測値の種類と範囲、前の状態を使う判断、出力の結果をつなぎ、固定の４入力を照合 |
| 4 | KA Core | 既存の組込みプラットフォームの問題のデバッグ | ゲーム内の代替評価を検証済み | 入力、自動変換、判断と出力の記録を照合し、単位を修正して正常・未確認を試す |
| 5 | KA Core | 組込みアーキテクチャの種類の識別 | ゲーム内の代替評価を検証済み | CPU・GPUを組む設計、専用の処理や一般の制御、他の用途の組込み構成を選ぶ |
| 6 | KA Core | 要件に合うアーキテクチャの評価 | ゲーム内の代替評価を検証済み | 周期的なフィルターと変わる制御を、遅れ・実行する量・更新・接続の条件で比較 |
| 7 | KA Core | ハードウェアとやりとりし制御するソフトウェアの設計・開発 | ゲーム内の代替評価を検証済み | 有効な信号と無効時の状態、余裕のある境目、変化と確認の模型を組む |
| 8 | KA Core | リアルタイムシステムの設計手法 | ゲーム内の代替評価を検証済み | 時間の要求、処理の内訳、最悪側の対策と境界の試験を構成 |
| 9 | KA Core | リアルタイムスケジューリングとスケジュール可能性の評価 | ゲーム内の代替評価を検証済み | 独立な二つの周期作業を20msまたは12ms進め、使用率と期限違反を評価 |
| 10 | KA Core | 時間制約・性質の形式仕様と検証の評価 | ゲーム内の代替評価を検証済み | Z3で合計８を超える条件の解(3,4,3)と、計算上限２で解なしを確認し、含めた前提を選ぶ |

関連する各模型の前提・検証は [既存調査](spd-embedded.md)、[リアルタイム OS](os-real-time.md) と [物理コンピューティング](git-physical.md)を参照。未照合は未実装の証拠ではない。

依頼919は [RP2040 データシート](https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf) の割込み許可・保留の区別を参考にした架空の模型。処理中の時刻進行、通知元の再主張、割込み優先度や実時間は扱わず、特定の実機の再現ではない。

依頼920は [Zephyr のセンサー API](https://docs.zephyrproject.org/latest/hardware/peripherals/sensor/index.html) の共通インターフェースを参考にした架空の模型。実 API の実行や装置ごとの精度・故障・安全性は評価しない。

依頼921は [MIT のフィードバック制御](https://ocw.mit.edu/courses/10-450-process-dynamics-operations-and-control-spring-2006/87bcc0d1b481eeca283f3c385325d755_1_systems.pdf) を参考にした離散時刻の架空の温度模型。一定の加熱・冷却、３刻目の外乱、完全な観測を仮定し、実際の熱の挙動や一般的な安定性は示さない。

依頼922は [Zephyr のセンサー取得と通知](https://docs.zephyrproject.org/latest/hardware/peripherals/sensor/fetch_and_get.html) を参考にした架空の切り分け。固定された故障・観測・３条件に限り、実デバッガーや実機の安全性は評価しない。

依頼923は [AMD の２入力 LUT](https://docs.amd.com/r/en-US/ug953-vivado-7series-libraries/LUT2) を参考にした固定配線の模型。実 FPGA の設定や API の操作は行わない。

3g の調査候補として、[SystemC TLM の概要](https://systemc.org/overview/systemc-tlm/)と [TLM 2.0 言語リファレンス](https://www.accellera.org/images/downloads/standards/systemc/TLM_2_0_LRM.pdf)にある時間分離を参照した。計算側が局所時間を進め、一定の間隔でシミュレーションの時間と同期する考え方だが、これだけで CS2023 の当該項目の範囲を確定できない。実機の同期や実時間の保証とは区別し、教材と原典の意図をさらに確認する。

依頼439の有界応答は [時間付きシステムの検証に関する研究](https://uppaal.org/texts/dimacs95.pdf)を手がかりにした固定例。通知ごとに１刻または２刻以内の応答を要求し、同じ記録でも仕様により判定が変わること、期限ちょうどの応答、期限後の応答、期限前で未確定の観測を比較する。２回の通知の例では、後の通知より前にあった応答ではその通知の要件を満たせない。有限記録の判定であり、時間付きオートマトンの実行やすべての実行のモデル検査ではない。

操作、検証、評価の範囲は[灯りの中に入る小さな計算機が、時間を守る仕事を選ぼう](workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline-audit.md)を参照。

操作、検証、評価の範囲は[小さな計算機に、測定の札と作業の余裕が収まるか調べよう](workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller-audit.md)を参照。

操作、検証、評価の範囲は[同じ色の計算をまとめて任せる時、移す時間まで比べよう](workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy-audit.md)を参照。

操作、検証、評価の範囲は[同じ周期の処理と、あとから規則が変わる処理を、どこで動かすか決めよう](workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge-audit.md)を参照。

操作、検証、評価の範囲は[小さな計算機で時刻と状態を記録し、模型の灯りを切り替えよう](workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output-audit.md)を参照。

操作、検証、評価の範囲は[急な合図をすぐ記録し、時間のかかる仕事は後で行おう](workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop-audit.md)を参照。

操作、検証、評価の範囲は[明るさの値を読み、境目で灯りが何度も切り替わらないようにしよう](workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band-audit.md)を参照。

操作、検証、評価の範囲は[測らない間は機器を休ませ、取った結果を順番どおりに渡そう](workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings-audit.md)を参照。

操作、検証、評価の範囲は[明るさの表示が合わない理由を、測る部品と計算の境目で見つけよう](workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value-audit.md)を参照。

操作、検証、評価の範囲は[灯りが応えるまでの時間を足し、いつまでに動くか決めよう](workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget-audit.md)を参照。

操作、検証、評価の範囲は[繰り返す二つの仕事を並べ、期限に間に合うか調べよう](workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter-audit.md)を参照。

操作、検証、評価の範囲は[締切のある仕事の時間と記録の置き場所を、先に確保しよう](workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record-audit.md)を参照。

操作、検証、評価の範囲は[一時の値、次も使う値、二つの仕事で使う値の置き場を決めよう](workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory-audit.md)を参照。

操作、検証、評価の範囲は[急ぐ観測のために、記録を置く場所を先に用意しよう](workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget-audit.md)を参照。

操作、検証、評価の範囲は[観測や灯りが壊れたとき、模型がどう知らせるかを先に確かめよう](workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern-audit.md)を参照。

操作、検証、評価の範囲は[灯りの締切を越える組合せがあるか、決めた条件から探そう](workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample-audit.md)を参照。

操作、検証、評価の範囲は[持ち歩く目覚ましを、時刻が不明な時も分かるように設計しよう](workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests-audit.md)を参照。
