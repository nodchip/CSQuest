# OS-Scheduling：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.209–210。[既存の調査](os-scheduling.md)、依頼の実装とテストを照合した。状態は[追跡方法](coverage-status.md)に従う。固定の仕事・時刻の模型は実 OS の一般の性能や自由な説明を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | プリエンプティブ・非プリエンプティブな方式 | 検証済み | `forge-scheduler-policies` で先着順と時間切れでの交代、最短の仕事を選んで続ける方法と途中で残り時間に応じて交代する方法を比較する。 |
| 2 | KA Core | スケジューラと方針 | 検証済み | `forge-scheduler-policies` で先着順、最短ジョブ、固定優先度、ラウンドロビン、多段フィードバックを時刻と作業に対応づける。 |
| 3 | KA Core | 対称型マルチプロセッサのスケジューリングとキャッシュ一貫性 | 検証済み | `forge-smp-scheduling` で負荷分散とキャッシュ親和性を比較し、写しの無効化と更新値の引渡しを操作する。 |
| 4 | KA Core | タイマー | 検証済み | `forge-scheduler-policies` で一つのハードウェアタイマーに最も早いソフトウェアタイマーを設定し、同時刻の予定をまとめて処理する。 |
| 5 | KA Core | 公平性と飢餓 | 検証済み | `forge-scheduler-policies` でエイジングで古い修理の飢餓を避ける効果と手紙の滞留を比較し、比例配分で重みごとの時間枠を求める。 |
| 6 | Non-core | 省エネルギー・リアルタイムのスケジューリング | 検証済み | `forge-realtime-energy` で周期仕事の期限を確かめ、稼働時と待機時の電力を比べて期限内の最小消費となる速度を選ぶ。 |
| 7 | Non-core | 協調的スケジューリング | 検証済み | 自発的な譲渡と一仕事だけの中断、futex の比較と待機、起床後の再取得を区別する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 一般的な方式の優先度・性能・公平性を比較 | ゲーム内の代替評価を検証済み | `forge-scheduler-policies` で優先度・初回待ち・完了までの時間・比例配分を比べて方式を選ぶ。自由な説明は評価外。 |
| 2 | KA Core | 方式とアプリケーション分野の関係 | ゲーム内の代替評価を検証済み | `forge-scheduler-policies` で応答が重要な対話処理と期限を守る処理で異なる方式を選ぶ。任意の用途の説明は評価外。 |
| 3 | KA Core | 短期・中期・長期・I/O スケジューラの違い | ゲーム内の代替評価を検証済み | `forge-task-contexts` で新しい仕事の受付、次の CPU の仕事、退避と復帰、装置要求を４種の判断に割り当てる。自由な説明は評価外。 |
| 4 | KA Core | 非対称・対称マルチプロセッシングの適否を評価 | ゲーム内の代替評価を検証済み | `forge-smp-scheduling` で準備済みの単一の仕事と受付担当の故障という二場面で、対称・非対称の構成を選ぶ。任意の機器・要件の設計は評価外。 |
| 5 | KA Core | プロセスとスレッドの適否を評価 | ゲーム内の代替評価を検証済み | `forge-task-contexts` で記録の即時共有にはスレッド、終了の影響を分けて記録を渡すにはプロセスとメッセージを選ぶ。任意の用途での設計は評価外。 |
| 6 | KA Core | プリエンプション・期限付き方式が有益な状況 | ゲーム内の代替評価を検証済み | `forge-scheduler-policies` で初回応答を早める交代と、途中で届いた仕事の期限を守る交代を選ぶ。自由な列挙は評価外。 |
| 7 | Non-core | 他の OS 機構や計算機以外への順序付けの応用 | ゲーム内の代替評価を検証済み | 代替評価。円盤の移動、宛先別の到着、作業の前後関係と分担、窓口での期限と待ち時間から方式を選ぶ。自由な説明は評価外。 |

各依頼の時刻、固定仮定と出典は [スケジューリングの記録](os-scheduling.md) を参照。`tests/timer-scheduling.test.js`、`tests/cache-affinity.test.js`、`tests/scheduler-roles.test.js`、`tests/multiprocessor-roles.test.js`、`tests/process-thread-choice.test.js`、`tests/scheduler-goals.test.js` 等は模型を検査する。個別の例は全負荷での保証ではない。

依頼1285は [Pillai・Shin の期限付き処理と電圧調整](https://www.cs.cmu.edu/~15-821/assets/READINGS/PAPERS/pillai2001.pdf)と[Martin・Siewiorek の電力と速度](https://www.cs.cmu.edu/~tlm/papers/islped99_8_2.pdf)を参考にする。架空の６単位の仕事、６刻、期限３・６、速度１〜３、稼働電力が基本２または８と速度の３乗の和、待機電力１という固定模型。`tests/energy-schedule.test.js` は12条件の各刻・消費・期限、４条件の最小選択と復元を検査。実測、実際の電圧と周波数の関係、切替費用、温度や実 OS の期限保証は扱わない。

依頼 `forge-scheduler-policies` の操作、検証、評価の限界は[炉を使う仕事の順番を組み立てる](forge-scheduler-policies-audit.md)を参照。

依頼 `forge-smp-scheduling` の操作、検証、評価の限界は[二つの炉に仕事と写しを分ける](forge-smp-scheduling-audit.md)を参照。

依頼 `forge-task-contexts` の操作、検証、評価の限界は[中断した仕事を続きから動かす](forge-task-contexts-audit.md)を参照。

依頼 `forge-realtime-energy` の操作、検証、評価の範囲は[刻限を守って灯り炉を動かす](forge-realtime-energy-audit.md)を参照。

依頼 `forge-cooperative-queues` の操作、検証、評価の範囲は[道具と作業台をゆずり合う](forge-cooperative-queues-audit.md)を参照。
