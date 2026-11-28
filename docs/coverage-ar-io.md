# AR-IO：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.105。[既存の調査](ar-io.md)と依頼を照合した。状態の意味は[追跡方法](coverage-status.md)を参照。親と子の重複は集計時に検討する。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 入出力の基礎 | 部分 | 454・105で受渡し、ポーリング、割込みの固定例。入出力全般や実装は未評価。 |
| 1a | CS Core | ハンドシェイクとバッファ | 検証済み | validとreadyの4条件、満杯での保持・再開、同じ立上りで排出と格納、有限の1/2枠を比較。 |
| 1b | CS Core | プログラムによる入出力 | 検証済み | CPUが状態ビットを確認してからデータを読み、消費・保存・期限切れを識別する。I/Oの通知とCPU/DMAの転送主体を区別。 |
| 1c | CS Core | 割込み駆動の入出力 | 検証済み | 状態の通知、CPUによるデータ読込み、装置の原因処理、待ち行列と後処理の順を選ぶ。 |
| 2 | CS Core | ベクタ、優先順位、割込み応答 | 検証済み | Cortex-M4形式のベクタ表、外部IRQ3/4の入口、優先順位の値、保留、割込み処理の途中への復帰を比較。 |
| 3 | CS Core | 入出力装置 | 検証済み | キー、ポインター、カメラ、温度センサー、画面、アクチュエーターについて入力／出力・形式・故障時の状態を比較。 |
| 4 | CS Core | 外部記憶の物理構成と装置 | 検証済み | 磁気装置の回転・ヘッド・トラック・セクターとNANDフラッシュのセル・ページ・消去ブロック・制御による物理位置を比較。 |
| 5 | CS Core | バスの基礎 | 部分 | 454・819・132で受渡し、調停、DMAの固定例。一般のバス規格や実装は未評価。 |
| 5a | CS Core | バスのプロトコル | 検証済み | アドレス、データ、制御を区別し、AXIの5チャネルの方向と完了、I²Cで共有する線、USB・PCIeの接続を比較。 |
| 5b | CS Core | バス調停 | 検証済み | 三装置の固定優先と巡回、許可と受取の違い、止まった刻と飢餓、実効待ち時間を比較。 |
| 5c | CS Core | DMA | 検証済み | 転送の設定、方向・範囲、別機構による読書き、CPUの重なり、バス競合、完了と同期を比較。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 割込み制御図を分析し制御・データ転送への利用を説明 | ゲーム内の代替評価を検証済み | 装置、コントローラー、CPU、RAMの矢印に相当する表を読み、通知とデータ転送、優先制御と応答を選ぶ。 |
| 2 | CS Core | コンピュータ内の各種バスを列挙 | ゲーム内の代替評価を検証済み | チップ内AXI、メモリバス、基板上I²C、USB、PCIeの例・用途・接続関係から正しい組合せを選ぶ。 |
| 3 | CS Core | 磁気ディスクと SSD の利点を比較 | ゲーム内の代替評価を検証済み | 仮定した4 KiBランダムと64 MiB連続の読みの時間、容量・価格、書換え、復元の観点を比較し、二用途へ代替選択。 |

依頼984は [Arm Cortex-M4 Datasheet](https://developer.arm.com/-/media/Arm%20Developer%20Community/PDF/Processor%20Datasheets/Arm%20Cortex-M4%20Processor%20Datasheet.pdf) の優先度・入れ子と状態の保存・復帰を参考にした固定模型。低優先の処理中に高優先が到着し、入れ子を許す場合と許さない場合の入口と完了順を比較する。入口32・48は架空の番号であり、実機のベクタや配置ではない。同時到着、同優先度、実際のマスク機構、応答時間や実ハードウェアは扱わない。`tests/interrupt-priority.test.js` で両方式の順序、入口、戻り先、保存を検査する。

依頼984に、受付停止中に水鐘と火鐘を順に待機させ、再開後に高優先の火鐘から処理する条件を追加。両方が待機する状態と誤った入口、旧途中記録を `tests/interrupt-priority.test.js` で検査。これは固定された受付停止の模型で、実機のマスク機構や同時到着を再現しない。旧版の達成は保持し、現行の３条件を完了するまでは追加条件が未確認と表示する。

依頼1018は文字、接触、温度、画像を受け、表示または回転につなぐ固定例。タッチ画面の入力と表示を区別し、温度30・80と閾値50は架空の条件である。[Linux の入力イベント](https://www.kernel.org/doc/html/latest/input/event-codes.html) と [映像入力](https://www.kernel.org/doc/html/latest/userspace-api/media/v4l/video.html)を参照。実機の接続、ドライバーや個々の製品の機能を評価しない。`tests/device-path.test.js` で装置組合せ、温度条件と保存を検査する。

依頼1021は CPU と記憶の読取り・書込みの６つの札を、番地・内容・操作の合図に分類する。[University of Washington のシステムバスの図](https://courses.cs.washington.edu/courses/cse390b/23wi/lectures/Lecture%209.pdf)と [University of Pittsburgh の信号解説](https://people.cs.pitt.edu/~cho/cs1541/current/handouts/lect-io_2up.pdf)を参照。`tests/bus-signals.test.js` で６札と３選択の18通り、保存と達成条件を検査する。役割別の簡略模型で、実規格、時分割された信号や各バスの接続先・タイミングは評価しない。

依頼1022は同じ I²C バスにある２装置の重複する住所、USB ホストからハブの２枝、PCIe の２ルートポートと各リンク先を比べる固定例。各装置が選べる住所と接続は架空の条件である。[Linux の I²C バスと装置](https://docs.kernel.org/i2c/i2c-sysfs.html)、[USB のツリー](https://docs.kernel.org/driver-api/usb/usb.html)、[PCIe ルートとリンク](https://docs.kernel.org/PCI/controller/pci-controller-drivers.html)を参照。`tests/bus-topology.test.js` で４住所組合せ、各２ポート、保存と達成条件を検査。列挙・アドレス割当、電気的条件、実ドライバー・性能や各規格の全機能は評価しない。

操作、検証、評価の範囲は[合図をそろえて、荷物を一つずつ渡す](workshop-pass-each-parcel-once-through-the-hatch-audit.md)を参照。

操作、検証、評価の範囲は[準備の合図を読み、品物を受け取る](workshop-read-the-status-before-taking-the-parcel-audit.md)を参照。

操作、検証、評価の範囲は[二つの鐘が鳴ったら、応じる順を決める](workshop-choose-which-bell-to-answer-first-audit.md)を参照。

操作、検証、評価の範囲は[見る道具、動かす道具、知らせる道具を選ぶ](workshop-match-the-devices-to-what-they-sense-and-do-audit.md)を参照。

操作、検証、評価の範囲は[回る棚と動かない棚のどちらに記録を置くか](workshop-choose-how-to-keep-the-outside-archives-audit.md)を参照。

操作、検証、評価の範囲は[装置をつなぐ道ごとに、受け渡しの決まりを選ぶ](workshop-choose-the-right-road-for-each-device-audit.md)を参照。

操作、検証、評価の範囲は[一本の道で、次に通る荷車を決める](workshop-give-every-cart-a-turn-at-the-crossing-audit.md)を参照。

操作、検証、評価の範囲は[荷物を任せ、計算台は別の仕事を進める](workshop-let-the-carrier-move-the-crates-audit.md)を参照。
