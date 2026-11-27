# OS-Real-time：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.214–215。[追跡方法](coverage-status.md)に従い、６トピックと４例示学習成果を個別に記録する。模型の攻略は実機での設計・安全性や自由な説明を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | プロセス・仕事のスケジューリング | 検証済み | `forge-realtime-energy` で周期で優先する固定方式と、到着した仕事の期限で優先する方式の並びと実行結果を比較する。 |
| 2 | KA Core | 期限とリアルタイムの問題 | 検証済み | `forge-realtime-energy` で各周期の期限、予定を基準にした起動、周期を超える実行、負荷が処理能力を上回る場合を区別する。 |
| 3 | KA Core | 低遅延、ソフト・ハードリアルタイム | 検証済み | `forge-realtime-energy` で毎回の期限、遅れによる品質の低下、平均を短くしたい仕事を区別し、平均と超過件数を比較する。 |
| 4 | Non-core | リアルタイム環境でのメモリ・ディスク管理要件 | 検証済み | `forge-realtime-recovery` で必要な頁の事前読込みと固定、実行中の書込みが終わるまでディスクを使えない場合を比較し、期限に必要な準備を選ぶ。 |
| 5 | Non-core | 故障、リスクと復旧 | 検証済み | `forge-realtime-recovery` で実際の進捗を監視し、遅い正常な仕事と停止を区別する。再起動の開始と安全な表示の復帰も別に扱う。 |
| 6 | Non-core | 安全性を含む特有の配慮 | 検証済み | `forge-realtime-recovery` で確認できない途中は表示を確認中にし、設定と新しい合図を確かめてから復帰する。期限に必要な頁と CPU を準備する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | リアルタイムシステムの特徴を説明 | ゲーム内の代替評価を検証済み | `forge-realtime-energy` で仕事の時刻が要件に含まれる例でハードとソフトを選び、平均の短さや有限の観察と区別する。自由な説明は評価外。 |
| 2 | KA Core | 遅延の原因と性質を説明 | ゲーム内の代替評価を検証済み | `forge-realtime-energy` で作業時間、優先度の高い仕事による中断、鍵の待ち時間と、遅延を減らす方式を比較する。実測と自由な説明は評価外。 |
| 3 | KA Core | リスクを含む特有の配慮と対策を説明 | ゲーム内の代替評価を検証済み | `forge-realtime-recovery` で見落としと誤検知、資源の不足、以前の状態を使うリスクに合う対策を選ぶ。任意のリスク分析は評価外。 |
| 4 | Non-core | 特定のリアルタイム OS の機能・仕組みを説明 | ゲーム内の代替評価を検証済み | `forge-realtime-recovery` でFreeRTOS のプリエンプション設定と自発的に譲る方式を比べ、高優先の仕事の完了時刻を判断する。実機の設定と自由な説明は評価外。 |

依頼133・134の期限と優先度の固定例は [OS-Real-time](os-real-time.md) を参照。依頼420は３刻周期と３仕事の長さを固定し、終了後の相対待機と基準時刻への待機、最初の仕事が周期を超える場合を比較する。依頼395の停止距離・遮蔽時の仮定は [SPD-Robot](spd-robot.md) を参照。関連検査は `tests/deadlines.test.js`、`tests/inversion.test.js`、`tests/periodic-timing.test.js`、`tests/robot-safety.test.js`。実測や一般的な期限保証ではない。

依頼757は [CMU の優先方式](https://www.cs.cmu.edu/~UniCon/reference-manual/Reference_Manual_62.html) と [Linux の期限スケジューリング](https://docs.kernel.org/6.1/scheduler/sched-deadline.html) を参考に、Ａ＝周期４・仕事２、Ｂ＝周期６・仕事３を単一 CPU・切替え費用０で12刻実行する。各仕事の期限は次の到着時刻。固定優先は AABBAABBAABB で最初のＢが時刻６に１刻残り、期限順は AABBBAABAABB で12刻までの期限を守る。`tests/realtime-schedule.test.js` で両順序、期限、途中記録と不正操作を照合。期限超過後も仕事を残す固定模型で、一般の負荷や実システムの期限を保証しない。

依頼758は [Linux の mlock の説明](https://man7.org/linux/man-pages/man2/mlockall.2.html) と [Linux のジッター低減](https://docs.kernel.org/timers/no_hz.html) を参考に、１枠の頁を事前に取り寄せて固定する場合と、準備なし・固定なしを比較する。準備の後に別頁が枠を求め、固定なしは退避、固定ありは別頁が待つという固定規則。取寄せ３刻・処理１刻・期限３刻で、合図後はそれぞれ４・４・１刻。`tests/realtime-memory.test.js` で３準備と履歴を検査する。固定操作の成功・費用０を仮定し、実機の遅延、権限・上限、他のフォールトや期限の保証は評価しない。

依頼759は [Linux の watchdog API](https://docs.kernel.org/6.10/watchdog/watchdog-api.html) と [ロックアップ検知](https://docs.kernel.org/admin-guide/lockup-watchdogs.html) を参考に、６刻までの進捗と合図、３・５刻の期限を比較する固定模型。停止時は時刻３・５に再起動を開始し、４刻かかる正常な仕事は３刻で誤検知、５刻なら継続する。見張り自身の毎刻の合図では停止を検知できない。独立した仕掛けで水門が閉じるのは模型の仮定で、watchdog や再起動自体が安全状態を保証することはない。`tests/watchdog-recovery.test.js` で全６場面と復元を検査する。

依頼760は [CMU のリアルタイムシステムの分類](https://users.ece.cmu.edu/~koopman/des_s99/real_time/) と [Linux の最悪遅延の説明](https://docs.kernel.org/next/core-api/real-time/kernel-configuration.html) を参考に、固定の応答列１・１・１・５と３・３・３・３を比較する。平均２・３に対し、期限３刻の超過は１・０回。ハード・ソフト・期限要件なしの架空の仕事を分類し、４件の観察から将来の上限を保証しないことを扱う。`tests/latency-deadline.test.js` で平均・期限・分類・復元を検査する。実性能や期限保証は評価しない。

依頼761は [FreeRTOS のタスクスケジューリング](https://github.freertos.org/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/04-Task-scheduling) と [FreeRTOS の協調方式](https://www.freertos.org/media/2018/161204_Mastering_the_FreeRTOS_Real_Time_Kernel-A_Hands-On_Tutorial_Guide.pdf) を参考に、低い仕事４刻、高い仕事１刻・時刻２に実行可能、単一 CPU・切替え費用０を仮定する。プリエンプションありと協調方式で時刻２に譲る例では高い仕事は３刻に終了し、譲らない場合は低い仕事が終了し待機に移る時刻４から実行して５刻に終了する。`tests/freertos-preemption.test.js` で実行順と履歴を検査。実際の RTOS の実行・割込み遅延・他のタスクや期限保証は評価しない。

依頼762は [University of York の固定優先度の応答時間解析](https://www.cs.york.ac.uk/rts/static/papers/R%3ADavis%3A2008a.pdf) を参考に、通常の仕事量２・３、４刻周期の高優先仕事量１・２、期限６を比較する。通常の仕事量から始め、長さ R の半開区間に届く高優先仕事を切上げ R/4 回として加える反復。４場面は２→３→３、３→４→４、２→４→４、３→５→７。`tests/response-bound.test.js` で各反復、終点４の扱い、途中記録を検査する。独立した２種類の周期仕事・固定優先・単一 CPU・プリエンプション・費用０・既知の最大仕事量を仮定し、実機や他の到着・待機は評価しない。

依頼763は [FreeRTOS の切替え](https://github.freertos.org/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/04-Task-scheduling) と [Linux の mlock](https://man7.org/linux/man-pages/man2/mlockall.2.html) を参考に、優先度の切替えと頁の固定を架空の単一 CPU の水門で組み合わせる。時刻２に閉門指示、時刻４が期限、通常作業４刻・閉門１刻・頁取寄せ３刻。固定とプリエンプションでは時刻３、固定と譲らない協調方式では５、固定なしではそれぞれ６・８に閉門。固定して時刻２に自発的に譲る場合も３。`tests/realtime-rescue.test.js` は４設定、譲渡、履歴を検査する。FreeRTOS にページングがあることを意味せず、固定成功・準備済み・切替え費用０の仮定であり、実機の安全性や期限を保証しない。

依頼 `forge-realtime-energy` の操作、検証、評価の範囲は[刻限を守って灯り炉を動かす](forge-realtime-energy-audit.md)を参照。

依頼 `forge-realtime-recovery` の操作、検証、評価の範囲は[合図が途切れた灯り炉を立て直す](forge-realtime-recovery-audit.md)を参照。
