# 案内道具の反応を確かめる

旅人の案内所の依頼 `guide-platform-io` は「旅人の知らせを預かる」と「案内の出典を残し、誤りを直す」の達成後に受けられる。

| CS2023 SPD-Common（すべて CS Core、印字302頁） | 体験と判定 |
| --- | --- |
| トピック1.a 入力 | 光センサーの６測定から灯の境目を選ぶ。ボタンの二値と操作器の向き・大きさを区別し、中立付近のゆれを除いて地図を切り替える。手で押す入力と、操作に振動を返す装置の役割も確認する。 |
| トピック1.c 要件 | 有効なログインと係の権限で地図変更を判定する。配信が止まったら時点付きの控えを表示して閲覧を続け、現在の通行状態を未確認と知らせる。車側で指示の期限とセンサーの状態を見張り、どちらの不調でも止める。 |
| トピック1.d 出力 | センサーが距離１を読んだとき、表示灯だけ変えた状態とモーターも止めた状態を比較する。保存の成否と振動設定の４条件で、振動と文字の合図をそれぞれ確認する。 |

センサーの計測値、操作器の振れ、車の動作や時刻は固定模型。モーターの減速距離、実機の較正、利用者が認識する振動、全障害での可用性、認証の構築や安全性の証明は評価外。振動はテキストで模型の出力を示す。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Raspberry Pi の ADC と GPIO](https://www.raspberrypi.com/documentation/pico-sdk/hardware.html)、[Godot の入力と軸のデッドゾーン](https://docs.godotengine.org/en/stable/tutorials/inputs/controllers_gamepads_joysticks.html)、[Android の触覚フィードバック](https://developer.android.com/develop/ui/views/haptics/haptics-principles)、[ROS の車輪制御と指示のタイムアウト](https://control.ros.org/humble/doc/ros2_controllers/diff_drive_controller/doc/userdoc.html)。
- `tests/guide-platform-io.test.js` は光の境目、操作器の向き、モーターと表示灯を個別に検査した。振動と保存、許可と拒否、配信停止と復旧、通信断と測定不能の単独・同時発生での結果も検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。誤った光の境目、保存失敗で振動する設定、遠隔からの停止を待つ設定を差し戻し、全７段階を進めた。キーボードでの試行、地図表示方式の途中保存、達成ダイアログと結末絵、達成後の再開を検査した。 `scripts/guide-platform-io.playwright.js`
