# OS-Devices：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.211–212。[追跡方法](coverage-status.md)に従い、原典の６トピックと６例示学習成果をそれぞれ１項目として記録する。固定模型は実機の操作やドライバー開発能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | バッファリング戦略 | 検証済み | 二重バッファ、有限の容量、処理が遅いときに送る側へ待機を伝える実際の動作を比較する。 |
| 2 | KA Core | DMA、ポーリング、メモリマップド I/O | 検証済み | メモリマップドI/Oの制御・状態・データ、ポーリング、DMAの割当てとCPU時間の費用を区別する。 |
| 3 | KA Core | 記憶装置の管理と歴史的背景 | 検証済み | 順に読む記録、IBM RAMACの磁気ディスクからフラッシュSSDの保存へ、読み取り位置・更新・消去による管理の違いを比較する。 |
| 4 | Non-core | 装置インターフェースと抽象化層 | 検証済み | アプリ、OSの共通化する層、ドライバー、装置の制御回路を対応づけ、共通の操作と装置固有の部分を区別する。 |
| 5 | Non-core | ドライバーの目的、抽象、実装、試験の課題 | 検証済み | 二機種と、権限・対応する担当・切断時の完了を比べ、模型と実機の試験範囲を選ぶ。 |
| 6 | Non-core | 装置通信の高水準の耐障害性 | 検証済み | 返事がないときに完了・停止・切断・再失敗を区別し、状態確認、回復、回数を制限した再試行と書込みの重複確認を選ぶ。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 装置制御の構造と OS の仕組み・方針 | ゲーム内の代替評価を検証済み | ドライバーによる装置用の番地、記憶の範囲、バッファ、完了の確認を結びつける。 |
| 2 | KA Core | 装置管理の層とアーキテクチャ | ゲーム内の代替評価を検証済み | 共通の入出力窓口、装置の管理、ドライバー、制御回路のうちどこまで依頼が届いたか説明する選択肢を選ぶ。 |
| 3 | KA Core | 物理ハードウェアと OS の仮想装置 | ゲーム内の代替評価を検証済み | 一つの元の装置の区画から二つの非重複の仮想装置を作り、番号、範囲と故障の影響を照合する。 |
| 4 | KA Core | I/O のバッファリングと実装戦略 | ゲーム内の代替評価を検証済み | 一重と二重の差、有限のバッファへ送る量を相手の処理速度で調整する方法を選ぶ。 |
| 5 | KA Core | DMA の利点・欠点と適用場面 | ゲーム内の代替評価を検証済み | 鍛冶街の三依頼で所要時間と重なりを比較し、工房で転送量、CPU時間、記憶の割当てと完了を考える。 |
| 6 | Non-core | ドライバー作成の複雑さと実践 | ゲーム内の代替評価を検証済み | 中止と完了の非同期性、使われている記憶の寿命、成功・失敗・去った装置・遅い完了の試験を選ぶ。 |

依頼746は [UIC I/O Systems](https://www.cs.uic.edu/~jbell/CourseNotes/OperatingSystems/13_IOSystems.html) の二重バッファを参考に、３組を受け取る装置２刻・処理３刻、切替費用０の固定模型を比較。１皿15刻、２皿11刻で、`tests/io-double-buffer.test.js` は各刻の装置・CPU の動きを独立した期待列と照合する。実機速度、DMA の詳細、競合や一般の性能は評価しない。

依頼747は [Linux のデバイス I/O](https://docs.kernel.org/driver-api/device-io.html) と [OSTEP の I/O Devices](https://pages.cs.wisc.edu/~remzi/OSTEP/file-devices.pdf) を参考に、制御・状態・データを架空の番地に割り当て、３枚の受取りと普通のメモリを比較する模型。データ読取り時の消費はこの装置固有の約束で、実機のレジスタ、順序、アクセス幅、権限やドライバー実装は評価しない。`tests/mmio-registers.test.js` で状態遷移・不正な操作・途中履歴を検査する。

依頼748は [Linux の descriptor ring の例](https://docs.kernel.org/5.10/networking/device_drivers/ethernet/toshiba/spider_net.html) と [DMA mapping](https://docs.kernel.org/core-api/dma-api-howto.html) を参考に、３枠の依頼・装置処理・回収と４件目の折返しを操作する。単一の CPU 側と装置、順序どおりの成功と即時に見える状態変更を仮定し、実 DMA、アドレス変換、キャッシュ、メモリバリア、失敗と並行競合は扱わない。`tests/dma-descriptor-ring.test.js` は到達可能な操作順序の全探索で順序と所有状態を検査する。

依頼749は [OSTEP の磁気ディスク](https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf) と [Linux のブロック I/O](https://www.kernel.org/doc/html/v5.15/block/blk-mq.html) を参考に、４つの同時依頼について到着順と番号の近い順を、移動距離を費用に加える磁気の模型と一律費用の SSD の模型で比較する。各回の基本費用10・初期位置50とし、磁気は254・144、SSD は40・40。回転待ち、SSD の内部処理、並列性や実機性能は扱わず、`tests/storage-scheduling.test.js` で独立した手計算と履歴を照合する。

依頼750は [OSTEP の Flash-based SSDs](https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf) を参考に、２ブロック各３頁の更新・対応変更・有効頁の移動・消去と書込み回数を操作する。更新と対応変更は原子的に成功し、消去前に有効頁を移す模型で、実際の SSD の物理配置、障害時の復旧、摩耗分散や寿命は未評価。`tests/flash-translation.test.js` は短い全操作列で各論理記録の有効頁が一つに保たれることを検査する。

依頼751は [Linux device-mapper の linear target](https://docs.kernel.org/admin-guide/device-mapper/linear.html) を参考に、元の８区画をそれぞれ４区画の二つの仮想装置へ非重複で対応づける。範囲と開始位置、同じ番号の別の位置、元装置からの観察と共通障害を比較する。実装設定・権限・並行処理・実際の故障は扱わない。`tests/virtual-block-devices.test.js` で全区画の対応と境界、書込み・読取り・履歴を検査する。

依頼752は [Linux libATA のエラー処理](https://docs.kernel.org/driver-api/libata.html) と [USB の reset callbacks](https://docs.kernel.org/driver-api/usb/callbacks.html) を参考に、期限切れ後の通知喪失・停止・再試行失敗・切断を区別する固定模型。状態を確認できる場合と接続不能を仮定し、一つの読取りに対し初期化後１回だけ再試行する。実際の装置で同じ手順や状態確認が安全・可能とは限らず、副作用のある書込みは評価しない。`tests/device-recovery.test.js` で４場面と不正な操作・履歴を検査する。

依頼753は [Linux USB の URB 管理](https://docs.kernel.org/driver-api/usb/usb.html) と [URB の説明](https://docs.kernel.org/driver-api/usb/URB.html) を参考に、一つの依頼が完了する際に受取り箱を参照する固定模型。非同期の中止要求は完了通知を待たないため、箱を先に解放すると解放後の参照になる場合と、完了後の解放を比較する。実際には同期的に完了を待つ API もあり、切断と通知の競合、実装や実機の動作を網羅しない。`tests/driver-disconnect.test.js` はこの模型で可能な操作順を列挙する。

操作、検証、評価の範囲は[受け皿と装置を使って、届いた仕事を流す](workshop-keep-the-deliveries-moving-audit.md)を参照。

操作、検証、評価の範囲は[記録の種類に合わせ、どの棚のどこへ届くか調べる](workshop-choose-the-shelf-behind-the-storage-audit.md)を参照。

操作、検証、評価の範囲は[同じ依頼を、違う装置に分かる言葉で届ける](workshop-send-one-request-to-different-machines-audit.md)を参照。

操作、検証、評価の範囲は[返事のない装置を確認して、品を二度送らずに戻す](workshop-recover-a-delivery-without-duplicating-it-audit.md)を参照。
