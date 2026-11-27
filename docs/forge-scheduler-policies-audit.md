# 炉を使う仕事の順番を組み立てる

星鉄の鍛冶街の依頼 `forge-scheduler-policies` は、各地をつなぐ集いと四つの土地の依頼が進むと「計算道具を動かす」から受けられる。

| CS2023 原典（印字209〜210頁） | 体験と判定 |
| --- | --- |
| OS-Scheduling KA Core トピック 1・2、学習成果 1・2 | 先着順とラウンドロビンの初回待ち、最短ジョブと最短残り時間の到着から完了までの時間を比較する。多段フィードバックキューでは優先度の高い列を先に読み、装置を待つ前に使った CPU 時間も数える。 |
| OS-Scheduling KA Core トピック 4 | 時刻３に設定した時計を、あとから届いた時刻２の予定に合わせ直す。時刻７の２予定を同じ割込みで処理する。 |
| OS-Scheduling KA Core トピック 5、学習成果 1 | 固定優先度で古い修理が待ち続ける状況と、エイジングで修理を進めて手紙１通が待つ状況を比較する。ストライド方式の模型で時間を重み１対３に分ける。 |
| OS-Scheduling KA Core 学習成果 2・6 | 期限厳守と初回応答で向く方式をそれぞれ選ぶ。短い期限の仕事があとから届く例で、途中で交代すれば２件の期限に間に合うことを確かめる。 |

与えられた仕事と目的に合う方式の選択を、方式の比較や用途の説明の代替評価とした。自由な説明、任意の負荷での公平性の証明、実際の OS や装置の操作は評価外。１刻ずつ動く一つの炉とし、切替え時間は除く。多段の模型は２列、上の列での持ち時間は２刻、優先度の一斉引上げは扱わない。期限は指定した２件で確認する。実際の Linux のスケジューリングには周期・実行予算・受付制御などが加わる。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字209〜210頁、[OSTEP の基本方式](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf) と[多段フィードバックキュー](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf)、[Waldspurger・Weihl のストライド方式](https://dspace.mit.edu/entities/publication/8c904d2a-0875-4130-8cc1-a56c4bbf1b75)、[Linux の高分解能タイマー](https://docs.kernel.org/timers/highres.html) と[期限スケジューリング](https://docs.kernel.org/scheduler/sched-deadline.html)。
- `tests/forge-scheduler-policies.test.js` は、初回待ち、完了までの時間、優先度が下がる刻、分担、鐘の順、２つの期限と誤選択を検査する。最短残り時間の合計22刻は、各刻に実行可能な仕事の分岐を探索した独立の計算とも一致した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。先着順で応答が遅れる場合と途中到着の期限を過ぎる場合を差し戻し、全９段階を進めた。キーボードでの試行とフォーカス、選択の途中保存、達成ダイアログと依頼専用の結末絵、達成状態での再開と鍛冶街への帰還を検査した。 `scripts/forge-scheduler-policies.playwright.js`
