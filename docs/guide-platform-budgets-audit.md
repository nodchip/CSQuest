# 旅に合う案内道具を選ぶ

旅人の案内所の依頼 `guide-platform-budgets` は「旅人の知らせを預かる」と「案内の出典を残し、誤りを直す」の達成後に受けられる。

| CS2023 SPD-Common（すべて CS Core、印字302頁） | 体験と判定 |
| --- | --- |
| トピック1 概要 | ブラウザーで開所案内を公開する Web、携帯端末に地図と記録を残すモバイル、入力で船を動かし世界を更新するゲーム、専用ダイヤルに応答する対話型、鈴の機器内で働く組込み、測定と走行を結ぶロボットを３組で比較する。技術の重なりも解説する。 |
| トピック1.b.i 計算 | ５回すべて16ミリ秒以下という条件で、近くの動きを保ちつつ飾りの処理を簡略化する。３方式を、平均時間だけでなく全５回と期限超過回数で比較する。 |
| トピック1.b.ii 保存 | 48単位の不揮発性の領域に地図３枚と記録８単位を置く。元の地図なら62単位、保存用の地図なら44単位、元の地図１枚なら26単位だが２枚読めない。 |
| トピック1.b.iii メモリ | 64単位の作業メモリでは３枚を開く78単位が収まらない。表示する１枚だけなら42単位で、別の地図に切り替えられる。保存時のサイズと表示用のサイズは別に扱う。 |
| トピック1.b.iv 通信 | 圏外、アプリの終了、再接続、受領通知の消失を試す。同じ番号を再送し、２回目の送信で新たに受理された札が０枚でも受領が確認できる。 |
| 学習成果1 モバイルの制約 | 固定例でメモリ・保存・アプリの停止・通信・位置情報の許可への対処を選び、電池６単位の条件を満たす位置確認を判断する。小画面や片手操作も学習時の確認事項として示す。自由な列挙は評価外。 |

時間、容量、電池の単位はゲーム用の値。送信番号は重複しないものとし、図の縮小や圧縮方式の実装、任意の回線状況での配送の保証、実端末での開発や測定は評価外。３組のプラットフォームは指定された用途の例であり、別の技術でも条件を満たせる場合がある。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Web の端末機能](https://web.dev/learn/pwa/capabilities)、[Android の圏外時の設計](https://developer.android.com/topic/architecture/data-layer/offline-first) と[プロセスのライフサイクル](https://developer.android.com/guide/components/activities/process-lifecycle)、[Godot の更新処理](https://docs.godotengine.org/en/stable/tutorials/scripting/idle_and_physics_processing.html)、[Raspberry Pi の組込み機器用 SDK](https://www.raspberrypi.com/documentation/pico-sdk/hardware.html)、[ROS の車輪制御](https://control.ros.org/humble/doc/ros2_controllers/diff_drive_controller/doc/userdoc.html)。
- `tests/guide-platform-budgets.test.js` は５回分の処理時間、地図の保存と作業メモリ、受領の消失後の重複排除、電池と許可、誤選択と依頼の出現条件を検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。処理時間の超過、メモリ不足、記録が消えた場合を差し戻し、全８段階を進めた。キーボードでの試行、再送方法の途中保存、達成ダイアログと結末絵、達成後の再開を検査した。 `scripts/guide-platform-budgets.playwright.js`
