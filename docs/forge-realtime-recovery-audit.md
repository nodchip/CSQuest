# 合図が途切れた灯り炉を立て直す

星鉄の鍛冶街の依頼 `forge-realtime-recovery` は「刻限を守って灯り炉を動かす」の達成後に「計算道具を動かす」から受けられる。

| CS2023 原典（印字214頁） | 体験と判定 |
| --- | --- |
| OS-Real-time Non-core トピック 4 | ページフォールトを合図後に処理すると４刻、必要な頁の事前読込みと固定が済むと１刻。ディスクで３刻の書込みを先に始めると点検は時刻５、入力を事前に読むと時刻２に完了する。 |
| OS-Real-time Non-core トピック 5 | 正常でも４刻かかる場面で３刻の監視は誤検知する。５刻の監視なら正常な進捗を受け取り、真の停止では時刻５に再起動を始める。仕事の確認がないのに監視側が時計を戻し続ける構成も試す。 |
| OS-Real-time Non-core トピック 6、KA Core 学習成果 3 | 確認の途絶えた出力を安全側の「確認中」に切り替え、再起動後は設定の確認と新しい合図を待つ。期限に必要な CPU と頁の片方だけ手配すると遅れることも確認する。 |
| OS-Real-time Non-core 学習成果 4 | FreeRTOS の `configUSE_PREEMPTION` を使った優先度の切替えと、協調方式で `taskYIELD()` する場合・譲らない場合を、時刻２の起床と３または５での完了から区別する。 |

リスクへの備えと復旧の選択を代替評価とする。実際の RTOS や記憶装置での測定、任意の安全性の証明、自由な説明は評価外。装置は開始した書込みを途中で止められず、頁の固定は準備中に成功する模型を使う。通知の表示は、監視対象の仕事とは別に切替え可能とする。再起動開始と正常な運転再開は別の時点で確かめる。頁の固定と切替えを組み合わせる場面は架空の OS で扱い、FreeRTOS の実習は優先度と譲渡のみに限る。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字214頁、[Linux の頁の固定](https://man7.org/linux/man-pages/man2/mlockall.2.html)、[監視タイマー](https://docs.kernel.org/watchdog/watchdog-api.html)、[FreeRTOS のスケジューラ実装](https://github.com/FreeRTOS/FreeRTOS-Kernel/blob/V11.1.0/tasks.c) と[カーネルの手引き](https://www.freertos.org/media/2018/161204_Mastering_the_FreeRTOS_Real_Time_Kernel-A_Hands-On_Tutorial_Guide.pdf)。
- `tests/forge-realtime-recovery.test.js` は、頁やディスクの所要時間、正常・停止・監視だけの進捗、各段階に表示する状態、FreeRTOS の選択、準備の４組合せ、誤選択を検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。固定されていない頁、古い準備表示、頁を待って期限に遅れる操作を差し戻し、全８段階を進めた。キーボードでの試行、再開確認の選択の途中保存、達成ダイアログと結末絵、達成後の再開を検査した。 `scripts/forge-realtime-recovery.playwright.js`
