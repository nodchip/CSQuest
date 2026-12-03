# 道具と作業台をゆずり合う

星鉄の鍛冶街の依頼 `forge-cooperative-queues` は「炉を使う仕事の順番を組み立てる」の達成後に「計算道具を動かす」から受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| OS-Scheduling Non-core トピック7（印字209頁） | ユーザー空間の協調型で途中で譲るとＢは時刻３、譲らないと時刻７に完了する。装置の合図を待つ仕事だけ止める場合も試す。Linux の futex は値を比べて待ちに入る操作を一体にすることで、直前の解放を見逃さない。通知が１人に届いても、Ｃが先に錠を取る場合はＢが取り直す。競合しない場合はユーザー空間の原子的な操作で取る。 |
| OS-Scheduling Non-core 学習成果7（印字210頁） | 磁気ディスク模型では先着順118と近い順60の移動を比較。等しい長さの荷物札を送る模型では宛先Ｂの初回到着を時刻５から２に早める。市の準備ではＡ→Ｂの順を守って独立したＣを別担当に割り当て、全体を時刻５に終える。市の受付では期限のある丙と待ち時間の長い乙を指定時刻内に案内する。 |

代替評価では、四つの新しい場面で制約に合う順を選んで結果を確かめる。任意の問題への適用や自由な説明は評価外。装置・回線・受付の処理時間は固定し、回線の各札は等長とする。待機と起床は具体的な割込み順に絞り、実際の Linux の実行、低レベルのメモリ順序、あらゆる割込み順に対する排他の証明は評価外。

道具の札を読み、鐘を待つ場面として表示する。Linux の操作名と戻り値の意味、一次資料は達成後に確認できる。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Python asyncio のタスクと協調型スケジューリング](https://docs.python.org/3/library/asyncio-task.html#task-object)、[Linux futex](https://man7.org/linux/man-pages/man2/futex.2.html)、[FUTEX_WAIT](https://man7.org/linux/man-pages/man2/FUTEX_WAIT.2const.html) と [FUTEX_WAKE](https://man7.org/linux/man-pages/man2/FUTEX_WAKE.2const.html)。
- `tests/forge-cooperative-queues.test.js` は時刻、取りこぼしと再取得の４通り、ディスクの移動、送信順、担当と前後関係、受付の順と時刻、誤選択を検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。途中で譲らない操作、通知を取りこぼす操作、乙を待たせすぎる規則を差し戻し、全８段階を進めた。キーボードでの試行、待ち方の選択の途中保存、達成ダイアログと結末絵、達成後の再開を検査した。 `scripts/forge-cooperative-queues.playwright.js`
