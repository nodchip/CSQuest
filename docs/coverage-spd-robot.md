# SPD-Robot：項目別の対応状況

出典は [CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp. 304–305。[追跡方法](coverage-status.md)の状態を用い、既存の[ロボット分野の記録](spd-robot.md)と依頼を照合した。以下の原典項目と学習成果はいずれも KA Core。`部分` は例があることを示し、全体の達成や検証完了を示さない。`未照合` は未実装と同義ではない。

## トピック

原典 7 の子項目は別行にし、親の 7 を独立した項目数として足さない。

| 原典番号 | 区分 | 内容の要約 | 状態 | 既存の例と残る範囲 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | ロボットのプラットフォームと機器の種類 | 検証済み | 据置き、関節の腕、車輪付きなどの機器を作業、移動範囲、制御部と結びつける |
| 2 | KA Core | センサー、組込み計算、動作器 | 検証済み | ３つの役割と観測→制御→動作・再観測を対応づけ、値が分からない場合を選ぶ |
| 3 | KA Core | ロボット用言語とライブラリ | 検証済み | C/C++やPython、装置のライブラリ、ROSの通信、実時間と試験の役割を比較 |
| 4 | KA Core | ロボットのソフトウェア構成 | 検証済み | ROSを例にノード、トピック、サービス、アクションとつながりの意味を選ぶ |
| 5 | KA Core | プラットフォームの制約と設計 | 検証済み | 物理的な幅、処理時間、電力と通信、期限に合わない場合の対応を選ぶ |
| 6 | KA Core | 物理系や模擬系との接続 | 検証済み | 共通の形式と時刻・座標、実機と模擬用のアダプター、接続の試験を選ぶ |
| 7a | KA Core | 順運動学 | 検証済み | 長さ２と１、角度０と相対90度の２リンクから先端(2,1)を算出・検証 |
| 7b | KA Core | 逆運動学 | 検証済み | 目標(2,1)に届く二通りの関節角と、到達できない(4,0)を選び、障害や関節制限を考慮 |
| 7c | KA Core | 動力学 | 検証済み | 同じ正味の力６N・質量２kgと３kgの加速度、位置と速度、摩擦や制約の影響を判断 |
| 7d | KA Core | ナビゲーションと経路計画 | 検証済み | 格子の幅優先探索を、通れる状態と新しい障害の場合に実際に比較し、経路を選ぶ |
| 7e | KA Core | 把持と操作 | 検証済み | 二面ではさむ位置・重心・摩擦、動く間の観測、滑りや物の変形への対応を選ぶ |
| 8 | KA Core | 安全性と相互作用 | 検証済み | 人の近くでの停止、独立した介入、分かる知らせ、条件を確認しての再開を判断 |

## 例示学習成果

| 原典番号 | 区分 | 内容の要約 | 状態 | 既存の例と残る範囲 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | 所与のロボットでアプリを設計・実装する | ゲーム内の代替評価を検証済み | 指定の模型の３部品を構成し、印あり・なし・不明で表示・動作を選ぶ |
| 2 | KA Core | Arduino ロボットを組み立て迷路走行をプログラムする | ゲーム内の代替評価を検証済み | Arduino想定の計算・観測・停止の役割と、固定迷路の７歩・経路なしの結果を選ぶ |
| 3 | KA Core | ロボット用の言語・技法と汎用開発を比較する | ゲーム内の代替評価を検証済み | 同じ計算でも実機の時間・入出力・現実の動きがある点を、制御と再現可能な模擬に対応づける |
| 4 | KA Core | ロボット設計と物理系・模擬系への接続の理由を説明する | ゲーム内の代替評価を検証済み | 切替可能な観測と指示を組み、誤差・遅れを除いた模擬・実物を想定した比較範囲を判断 |
| 5 | KA Core | ROS の構成要素と接続を設計する | ゲーム内の代替評価を検証済み | 観測・経路・制御と地図の要求を構成し、型と時刻、進捗・取消の経路を指定 |
| 6 | KA Core | プラットフォームが課す制約を議論する | ゲーム内の代替評価を検証済み | 模型の寸法と余裕、20msの計算、電池が少ない場合を数値と条件で判断 |

実機操作、実際のコードや自由記述は本作の操作方針に含まれない。ゲーム内の代替を設けた場合も、それらの能力を直接評価したとみなさない。各依頼の模型の前提と検証範囲は[既存の記録](spd-robot.md)を参照。

操作、検証、評価の範囲は[じっと働く腕と、道を動ける車を仕事に合わせて選ぼう](workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move-audit.md)を参照。

操作、検証、評価の範囲は[床の印を測り、小さな車にどう知らせるか決めよう](workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application-audit.md)を参照。

操作、検証、評価の範囲は[車の短い制御と、机で繰り返す試験に合う道具を選ぼう](workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation-audit.md)を参照。

操作、検証、評価の範囲は[模型の車で、観測、問合せ、途中で止められる仕事をつなごう](workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action-audit.md)を参照。

操作、検証、評価の範囲は[車が通れる幅と、判断する時間と電力を確かめよう](workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits-audit.md)を参照。

操作、検証、評価の範囲は[机の模型と車の計算で、同じ観測を受け取れるようにしよう](workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model-audit.md)を参照。

操作、検証、評価の範囲は[二つの棒をつないだ腕で、先端の位置と角度を確かめよう](workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it-audit.md)を参照。

操作、検証、評価の範囲は[同じ力でも、荷物で車の動きがどう変わるか確かめよう](workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads-audit.md)を参照。

操作、検証、評価の範囲は[小さな車の迷路を調べ、道がなければ止まろう](workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked-audit.md)を参照。

操作、検証、評価の範囲は[軽い模型をつかみ、滑った時は台に戻そう](workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder-audit.md)を参照。

操作、検証、評価の範囲は[人が近づいたら小さな車を止め、次にどうなるか伝えよう](workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path-audit.md)を参照。
