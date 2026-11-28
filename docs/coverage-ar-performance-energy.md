# AR-Performance-Energy：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.106–107。[既存の調査](ar-performance-energy.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。親子の重複は集計時に検討する。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 性能、電力、記憶、通信の費用の評価 | 検証済み | 同一の仕事量で処理率、中央値、p95、平均電力とエネルギー、メモリと通信量を比較し、負荷と評価の範囲を選ぶ。 |
| 2 | KA Core | 分岐予測、投機、順序外実行、Tomasulo 法 | 検証済み | 2ビット予測、誤予測の取り消し、予約された演算の札と共通データ経路、順不同の実行と別の確定機構を比較。 |
| 3 | KA Core | ベクトルプロセッサと GPU の改良 | 検証済み | 処理位置・整数の加算結果を保ち、128/256の組と連続／離散アドレス間のGPU時間・ボード電力を実機で比較。 |
| 4 | KA Core | マルチスレッドのハードウェア支援 | 部分 | 90・814で同期・競合の固定模型。ハードウェア支援全体と実機は未評価。 |
| 4a | KA Core | マルチスレッド支援：競合 | 検証済み | 共有の読み書きの交錯、加算の取りこぼし、原子的加算、局所の結果を集計する代替を比較。 |
| 4b | KA Core | マルチスレッド支援：ロック実装 | 検証済み | CASで空きを検査・取得、AcquireとRelease、ロック内更新、競合・スピンと待機を固定条件で比較。 |
| 4c | KA Core | マルチスレッド支援：２点間同期 | 検証済み | 値を先に置き、Release/Acquireで対応する通知、受取確認で循環する二点間同期を比較。ARM命令とWindowsの実行を別に照合。 |
| 4d | KA Core | マルチスレッド支援：バリア実装 | 検証済み | 決まった参加人数、不可分の到着数と世代、全員が揃うまで待つ条件、再利用と同期を比較。 |
| 5 | KA Core | スケーラビリティ | 検証済み | 強・弱スケーリング、速度向上と並列効率、直列部分の上限、通信を含む規模ごとの比較。 |
| 6 | KA Core | VLIW/EPIC、アクセラレータ等 | 検証済み | VLIW命令束、Itanium EPICのテンプレートと区切り、動的発行と専用アクセラレータの比較。 |
| 7 | KA Core | 電圧・周波数の動的調整 | 検証済み | 動的電力、固定成分、仕事の負荷と稼働時間、動作点、期限、切り替え費用。 |
| 8 | KA Core | ダークシリコン | 検証済み | 回路の実装密度と同時動作の電力・熱の制約、核数と動作速度の選択、仕事の並行性。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 性能とエネルギー効率の指標を論じる | ゲーム内の代替評価を検証済み | 固定の1000件で処理率、応答分布、平均電力とJ/mJ、容量・通信を区別し、条件に基づいて計算台を選ぶ。 |
| 2 | KA Core | 投機実行図を分析し判断を記述する | ゲーム内の代替評価を検証済み | 予測と実際の分岐、仮結果5を破棄、正しい結果2を確定する表から、各時点で何を残すかを固定選択。 |
| 3 | KA Core | GPU の性能・電力ベンチマーク図を作る | ゲーム内の代替評価を検証済み | RTX 4070のWebGPUとボード電力から6組の観測点を用い、軸と点を選択すると、実データの散布図と数値表で結果を確認。 |
| 4 | KA Core | 並列の整数ベクトル加算プログラムを作る | ゲーム内の代替評価を検証済み | 各担当の添字と読み・書き、余る担当の範囲確認、GPUの完了後にCPUで結果を比較する並列計画を選択。 |
| 5 | KA Core | 代替アーキテクチャの設計選択を提案 | ゲーム内の代替評価を検証済み | 二形状のコンパイル出力と固定費・計算費の比較を読み、三種類の仕事に合う構成と検証計画を選ぶ。 |
| 6 | KA Core | 電圧・周波数の動的調整の要点を挙げる | ゲーム内の代替評価を検証済み | 電圧の二乗、周波数、仕事の依存、大きさの違う切替費用を比べ、調整と観測の条件を選ぶ。 |
| 7 | KA Core | ８ビット量子化と32ビットの省エネルギー改善を測る | ゲーム内の代替評価を検証済み | 同一の加算と全件の結果照合、二回のGPU実測をもとに、平均電力・経過時間・完了回数で一回のエネルギーを推定し、別入力の量子化誤差を比較する。 |

依頼1039は [Linux の性能調整](https://www.kernel.org/doc/html/next/admin-guide/pm/cpufreq.html)と [Berkeley の動的電力の説明](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2019/EECS-2019-146.pdf)を参考に、３つの固定電圧・周波数组と一定の基礎電力で、60億周期の所要時間と実行中のエネルギーを比較する。３設定×２基礎電力×２期限を `tests/dvfs-workshop.test.js` で独立した期待値と照合する。一定周期数・基礎電力・切替費用なしの模型であり、実行中の変更、電圧・温度に依存する漏れ、終了後の待機、実機の性能や消費は評価しない。

依頼1040は [Linux の負荷と周波数の説明](https://www.kernel.org/doc/html/next/admin-guide/pm/cpufreq.html)を参考に、計算と周波数に依存しない待機の２段階で３動作点を選び、切替えのエネルギー費用０・0.6を比較する。各９組の時間・消費を独立計算と照合し、期限４秒での最小がそれぞれ中速→低速・中速→中速になることを `tests/dvfs-phases.test.js` で検査する。固定時間・電力、切替え時間０の模型であり、実機の測定、利用率の推定、電圧依存の漏れや期限内の一般的な最適性は評価しない。

依頼1082は [Esmaeilzadeh らの電力制約とダークシリコンの研究](https://act-lab.org/doc/paper/2012-tocs-dark_silicon.pdf)を参考に、８核・電力上限16.5 W・待機１核0.5 W の固定模型で、通常５核と低速８核の仕事量を比較する。18条件を `tests/dark-silicon.test.js` で検査。実機の温度、電圧依存の漏れ、回路の異質性や実測は未評価。

依頼1083は [NVIDIA のスレッドとベクトル加算の説明](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/intro-to-cuda-cpp.html)を参考に、２組×４人から６要素への担当番号、要素ごとの整数加算、範囲外２人の抑止を操作する。全８担当と途中保存を `tests/parallel-vector-add.test.js` で検査。実際の GPU・プログラム記述・メモリ転送・性能・整数の桁あふれは未評価。

依頼1084は [ONNX Runtime の量子化](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)と [PyTorch の説明](https://pytorch.org/blog/quantization-in-practice/)を参考に、２縮尺・６値の丸めと切り詰め、仮の転送・変換費用を比較する。`tests/quantization-energy.test.js` で全12条件と費用を検査。実機のエネルギー、モデル精度や他の量子化方式は未評価。

依頼1085は [NVIDIA のメモリアクセスの説明](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html)を参考に、４人の４バイト読み取りを32バイト区画ごとにまとめる固定模型。連続・逆順・境界またぎ・飛び飛び・同一棚と、代表256組の区画・順序を `tests/coalesced-load.test.js` で検査。実 GPU のスレッド数、キャッシュ、書き込みや実測は未評価。

依頼1089は1083・1085・1088の関数を遠征で再利用し、８人の担当、２つの読み取り配置、16ブロックの暗号装置の比較を順に操作する。`tests/compute-rescue-journey.test.js` は進行条件・誤答・途中復元を検査。各模型の実機・性能上の限界は元の依頼と同じ。

依頼1233は [MIT の命令の依存と並列性](https://ocw.mit.edu/courses/6-189-multicore-programming-primer-january-iap-2007/d8d50f5afa5a5622eca63c16fd3fbcd8_f2_lvRuqp50.pdf)を参考に、３命令を１拍１命令で順に発行し、３拍の掛け算台と１拍の加算台を使う固定模型。２番は掛け算の結果を待ち、独立した３番を先に開始する場合と順序どおりの６拍を比較する。`tests/out-of-order.test.js` は５・６拍の結果、依存と発行前の拒否、途中保存・達成を検査。配信用画面で誤操作・再開・両方式・達成、320・390・1280px幅とキーボードを確認。投機・レジスタ改名・確定順・例外と Tomasulo 法全体は扱わない。

依頼1234は [Computation Structures の依存と改名](https://computationstructures.org/lectures/parallel/parallel.html)を参考に、同じレジスタへの２つの書込みと後続の読取りを２種類の完了順で比較する。危険な模型は結果を到着順で書き、後続は完了時に同じ名前から読む。札を付ける模型は発行時に後続を新しい結果 P2 に対応づける。`tests/register-renaming.test.js` は４条件の R3・R4、札、依存前の拒否と復元を検査。配信用画面で誤操作・再開・４条件・達成、320・390・1280px幅とキーボードを確認。表示する R3 は最新札の値で確定済み状態ではなく、投機、例外、命令の確定順、札の再利用や Tomasulo 法全体は扱わない。

依頼90の追加模型は [Rust の原子的操作の順序](https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html)を参考に、Ａがデータを書いて印を出し、Ｂが印を確認してデータを読む１回限りの引渡しを扱う。両値は原子的で、印を先に見て古いデータを読む簡略例と、Release の印を Acquire で読んで先行書込みを観測する場合を比較。実機や全ての許される実行を再現せず、同期がない通常変数のデータ競合を安全だと主張しない。`tests/barrier.test.js` は２方式の例、早すぎる読取りの拒否と旧記録を検査する。

操作、検証、評価の範囲は[速さだけで決めず、仕事に使った力と場所を比べる](workshop-compare-speed-with-energy-and-space-audit.md)を参照。

操作、検証、評価の範囲は[予想で進めても、正しい道の結果を残す](workshop-keep-the-right-result-after-a-guess-audit.md)を参照。

操作、検証、評価の範囲は[たくさんの札を運ぶ時間と電力を測る](workshop-measure-how-the-many-tiles-move-audit.md)を参照。

操作、検証、評価の範囲は[二列の札を一組ずつ足し、余る場所はそのままにする](workshop-add-each-pair-without-touching-extra-slots-audit.md)を参照。

操作、検証、評価の範囲は[帳面を一人ずつ使い、加算が消えないようにする](workshop-keep-the-ledger-while-just-one-worker-holds-it-audit.md)を参照。

操作、検証、評価の範囲は[値を置いてから合図を出し、受け取ったら返事をする](workshop-show-the-flag-after-the-parcel-is-ready-audit.md)を参照。

操作、検証、評価の範囲は[四人が揃ってから、一緒に次の作業へ進む](workshop-wait-for-everyone-before-opening-the-gate-audit.md)を参照。

操作、検証、評価の範囲は[八つの作業台を開く](workshop-find-how-many-benches-to-open-audit.md)を参照。

操作、検証、評価の範囲は[注文の種類に合う台が揃いました](workshop-choose-a-bench-for-each-kind-of-order-audit.md)を参照。

操作、検証、評価の範囲は[作業に合う速さで炉が動きました](workshop-turn-the-clock-to-match-the-work-audit.md)を参照。

操作、検証、評価の範囲は[電力の枠の中で核が動きました](workshop-light-only-the-cores-the-forge-can-feed-audit.md)を参照。

操作、検証、評価の範囲は[小さな記録で同じ答えが出ました](workshop-compare-wide-and-narrow-number-slips-audit.md)を参照。
