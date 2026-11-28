# GIT-Physical：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.164–165。[既存の調査](git-physical.md)と実装を照合。すべて KA Core。状態は[追跡方法](coverage-status.md)に従い、子項目を持つ親は重複計上しない。実機やコード作成の能力は固定模型の達成で証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | 物理世界との相互作用 | 部分 | 219〜222と1298の固定模型。実センサー・回路・アクチュエーターは未評価。 |
| 1a | KA Core | センサーからの取得 | 検証済み | 光の強さで変わる抵抗、電圧、基準、標本化、量子化をつなぐ |
| 1b | KA Core | 外部アクチュエーターの駆動 | 検証済み | 信号を読む入力と、LEDや別の負荷を駆動する出力の範囲を確認する |
| 2 | KA Core | 物理的な製作物との接続 | 部分 | 26・143・807の固定模型。CAD/CAMや実際の製作は未評価。 |
| 2a | KA Core | CAD | 検証済み | FreeCADで作った立体の土台・くぼみ・差の条件を読み、保存後の検査を構成する |
| 2b | KA Core | CAM | 検証済み | 実際のFreeCADで、設計した迷路と仮想工具の経路・指令・寸法を照合する |
| 2c | KA Core | 製作 | 部分 | 807で積層・切削・成形の固定模型。試作、実物の製作や評価は未確認。 |
| 2c-i | KA Core | 試作 | 検証済み | 外形の型と深さのある模型を使い分け、量産前の試験と修正を選ぶ |
| 2c-ii | KA Core | 積層造形 | 検証済み | 通路、層の向きと補助材を使い、積層で作れる形を判断する |
| 2c-iii | KA Core | 切削加工 | 検証済み | 切削工具の半径と加工の届く範囲を内側の溝と照合する |
| 2c-iv | KA Core | 成形 | 検証済み | 板の伸びと型の取り外し条件から覆いに成形を選ぶ |
| 3 | KA Core | モノのインターネット | 部分 | 10で消失と再送を操作。実際の物理機器や通信方式との接続は未評価。 |
| 3a | KA Core | ネットワーク接続 | 検証済み | 有線とネットワークへの中継の役割、段階ごとの接続と復帰を選ぶ |
| 3b | KA Core | 無線通信 | 検証済み | Wi-Fi、BLE、近接タグを設置・電力・距離・データ量で比較する |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | スイッチ・ボタンから LED を点灯 | ゲーム内の代替評価を検証済み | 画面のスイッチを制御部につなぎ、押す・離す時の入力と点灯を操作して確かめる |
| 2 | KA Core | センサーに応じてサーボを動かすシステムを作る | ゲーム内の代替評価を検証済み | 標本・変換・目標の送信・回転・位置確認・無効時の処理を選ぶ |
| 3 | KA Core | 光センサーに反応する回路とマイコンのコード | ゲーム内の代替評価を検証済み | 固定の回路で電圧を計算し、マイコンの読取りと表示への変換を選ぶ |
| 4 | KA Core | 可変抵抗を読む回路とプログラム | ゲーム内の代替評価を検証済み | 固定の回路で端子の電圧と10ビットの読み取りを求め、校正と範囲外の扱いを選ぶ |
| 5 | KA Core | CAD で３次元の形を作成 | ゲーム内の代替評価を検証済み | 既知の寸法のCADモデルの作図・立体差・保存・検査の工程を選ぶ |
| 5a | KA Core | CAD で３Ｄ形状とアフィン変換を示す | ゲーム内の代替評価を検証済み | FreeCADで検査したz軸回転と移動の合成、径や位置への影響を固定座標で計算する |
| 5b | KA Core | 物体のインスタンスを示す | ゲーム内の代替評価を検証済み | App::Linkで参照する二配置の位置と形の共有を区別し、元の寸法を変えた結果を選ぶ |
| 5c | KA Core | 製造方法・費用・時間を計画 | ゲーム内の代替評価を検証済み | 材料の量と単価、準備と作業の時間、寸法を確認する方法を組み立てる |
| 5d | KA Core | 実製作し計画との差を比較 | ゲーム内の代替評価を検証済み | 架空の試作記録で材料費・時間の差の計算と原因の記録を選ぶ |
| 6 | KA Core | G・M コードと CAD/CAM による迷路の検査 | ゲーム内の代替評価を検証済み | 固定のG・M指令の目的と順を選び、FreeCAD用の迷路と実際に照合した経路の結果を調べる |
| 7 | KA Core | IoT 薬剤ディスペンサーの通信選択と製作 | ゲーム内の代替評価を検証済み | 薬剤の代わりに木製の札を扱う固定模型で、有線・Wi-Fi・BLE・NFC・設置と消費を比較し、再送と作動を区別する |
| 8 | KA Core | 製作方式の違いと用途 | ゲーム内の代替評価を検証済み | 同じ工房の三つの製作物で材料の変化と要件を比較し作り方を選ぶ |

219 は暗・中・明の３値に対し、それぞれ０・90・180度を目標とする模型。各依頼の参照資料と前提は[既存の調査](git-physical.md)を参照。

依頼1298は [Arduino のボタンの例](https://docs.arduino.cc/built-in-examples/digital/Button)を参考に、仮想の入力・制御・出力を組み合わせてボタンと灯りを選ぶ。押す・離すと入力信号と点灯状態が変化する。電源と配線は仮定で、実物の LED・抵抗・回路やプログラム作成は評価しない。

依頼219は [Arduino の可変抵抗を使うアナログ入力](https://docs.arduino.cc/built-in-examples/analog/AnalogInput/)を参考に、つまみ左・中央・右の理想電圧０・2.5・５ V を扱う。模型では０〜1023に比例させて最も近い整数に丸め、０・512・1023とし、目標角度０・90・180度へ対応づける。丸めと角度は教材の規則で、実機の誤差や変換方式を保証しない。実際の配線・回路・コードや安全性は未評価。

依頼807では３列の断面の高さ２・３・１を、空から積み重ねる方法と高さ３の塊から削る方法で作り、別の覆いを板の加熱・型への密着・冷却で成形する。各方法と３列の全64高さを検査した。断面の段や成形順は模型で、実際の立体形状、素材、支持材、工具、廃棄物、精度、費用や安全性は評価しない。参考：[NIST: 積層造形](https://www.nist.gov/additive-manufacturing/what-additive-manufacturing)、[UC Davis: 真空成形](https://techfoundry.ucdavis.edu/vacuum-forming)。

同じ依頼の見積もりでは、仮定した段取りと１個あたりの費用・時間を足し、製作数１個・10個で積層と切削を比較する。数値は教材用で、現実の費用や加工時間を予測するものではない。

予定と結果の比較では、積層した１個を作り直す場合と切削の段取りが延びる場合を仮定し、費用と時間の差を求める。実製作、試作品の品質評価、実際の費用や時間は扱わない。

操作、検証、評価の範囲は[部屋の明るさを電圧で読み、灯りの絵に反映しよう](workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness-audit.md)を参照。

操作、検証、評価の範囲は[つまみを回した位置を、灯りの強さに対応させよう](workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting-audit.md)を参照。

操作、検証、評価の範囲は[操作ボタンをつなぎ、押すと小さな灯りが点くようにしよう](workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led-audit.md)を参照。

操作、検証、評価の範囲は[センサーの値で旗を回し、目標へ着いたか確かめよう](workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target-audit.md)を参照。

操作、検証、評価の範囲は[小物入れの立体を作り、くぼみの深さを確認しよう](workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package-audit.md)を参照。

操作、検証、評価の範囲は[同じ小物入れを回して置き、元の形だけを直そう](workshop-rotate-and-place-an-instance-without-copying-its-cad-shape-audit.md)を参照。

操作、検証、評価の範囲は[小物入れを一個試し、材料費と時間の計画を見直そう](workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time-audit.md)を参照。

操作、検証、評価の範囲は[層で作る、削る、型に沿わせる方法を使い分けよう](workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming-audit.md)を参照。

操作、検証、評価の範囲は[迷路の溝に沿う経路を、CADとCAMの記録で確かめよう](workshop-check-two-simulated-toolpaths-against-a-tabletop-maze-audit.md)を参照。

操作、検証、評価の範囲は[工房の道具を、置く場所と使う目的に合う方法でつなごう](workshop-connect-workshop-objects-by-the-link-that-fits-their-location-audit.md)を参照。

操作、検証、評価の範囲は[札を渡す装置をつなぎ、返事が来なくても二重に渡さないようにしよう](workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation-audit.md)を参照。
