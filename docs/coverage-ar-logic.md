# AR-Logic：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.102–103。[既存の調査](ar-logic.md)と関連する依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。すべて KA Core。親項目にのみある FPGA・高位合成も追跡し、子項目と数える際は重複させない。固定模型は実ハードウェアの設計能力を証明しない。依頼923では２つの設定可能な２入力 LUT を固定配線で組み合わせ、全８入力を確認する。実 FPGA の設定・配線・遅延・合成は扱わない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 組合せ論理・順序論理と FPGA | 部分 | 06・37で組合せ回路、265〜267で記憶とカウンター、923で設定可能な LUT の固定模型を操作。実 FPGA と一般の回路比較は未評価。 |
| 1a | KA Core | 基本的な組合せ回路 | 検証済み | 加算、選択、復号と二つのFPGA型ルックアップ表について、今の入力から出力を決め、全入力を照合する。 |
| 1b | KA Core | 順序論理の基本要素 | 検証済み | Dフリップフロップ、同期リセット、シフトレジスタ、カウンターとして働くPCと書き込み先を明示し、決まった立上りの状態を比較。 |
| 2 | KA Core | 設計支援ツール | 検証済み | HDLの論理確認、合成、配置配線、静的タイミング報告を区別。同じカウンターでYoWASP Yosysとnextpnr-ice40を実行し、25・380 MHzの合否を確認。 |
| 3 | KA Core | 高位合成 | 部分 | 925で２乗算と加算の依存関係を、乗算器１台・２台の固定模型で割り当てる。実ツールや一般の合成は未評価。 |
| 3a | KA Core | レジスタ転送表記 | 検証済み | 同時転送と順序付き更新を二つの立上りで比較し、更新前の値からの転送を選ぶ。 |
| 3b | KA Core | ハードウェア記述言語 | 検証済み | 連続代入とクロック付きの代入を選択し、Verilogで記述した2例をYoWASP Yosysの時系列SATで検証。 |
| 4 | KA Core | SoC 設計フロー | 検証済み | CPU、メモリ、入出力コントローラーを一つのチップにまとめる固定例で、統合仕様・クロック境界・検証・実装の順と条件を選択。 |
| 5 | KA Core | 物理的制約 | 部分 | 161・268・926・927で遅延、負荷、電力、伝搬の固定例を比較。実回路や一般の物理的設計は未評価。 |
| 5a | KA Core | ゲート遅延 | 検証済み | ゲートの伝搬・配線・レジスタの準備を経路に足し、クロック周期と律速経路を選ぶ。 |
| 5b | KA Core | ファンイン・ファンアウト | 検証済み | 入力数、駆動する接続先の数、容量と配線の合計、中継器の負荷や伝搬を固定値で比較。 |
| 5c | KA Core | エネルギー・電力 | 検証済み | 容量と活動率を固定し、電圧と周波数がCMOSの動的電力へ与える効果を算出。平均電力と動作時間からエネルギーを比較。 |
| 5d | KA Core | 光速 | 検証済み | 正確な真空中の光速を出典にし、固定の媒体を0.60cと仮定して片道・往復時間と期限を比較。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 真空管から VLSI、大型計算機から大規模構成への発展 | ゲーム内の代替評価を検証済み | ENIAC、System/360、Intel 386、倉庫規模の設計を年代と目的で照合し、集積の変化と構成規模・互換性・協調の変化を区別。 |
| 2 | KA Core | 異種構成要素の内外での並列性と依存関係 | ゲーム内の代替評価を検証済み | CPU内のSIMDと直前出力に依存するループを実コンパイラーで比較し、CPUとGPU間での入力、計算、返却の依存・独立作業・待機を固定選択で評価。 |
| 3 | KA Core | 並列性と電力消費の関係 | ゲーム内の代替評価を検証済み | 既存の短い準備・長い準備で稼動台数を比較し、速度・電力・総エネルギー、期限と上限を両立できない場合を判断。 |
| 4 | KA Core | ALU・レジスタ・CPU・メモリの基本要素を設計 | ゲーム内の代替評価を検証済み | ALUの加算とAND、レジスタ、PC、棚の書き込み先を選び、固定の命令列で接続結果を照合。 |
| 5 | KA Core | 簡単なコンピューターの構成要素を評価 | ゲーム内の代替評価を検証済み | 別のHDLに対する時系列SAT検査で、加算直前の状態と繰上がり、保存と分岐の後のPC、作業レジスタ、棚2の値を確認。 |
| 6 | KA Core | パイプラインのタイミングとデータ依存を分析 | ゲーム内の代替評価を検証済み | 二段化の周期と遅延、既存の二命令3モードの完了時刻・待ち・誤った値を比較し、転送可否を選ぶ。 |

`tests/shift-register.test.js`、`tests/two-bit-counter.test.js`、`tests/gate-delay.test.js`、`tests/instruction-pipeline.test.js`、`tests/parallel-energy.test.js` 等は固定模型の一部を検査する。前提・出典は[既存の調査](ar-logic.md)を参照。未照合は未実装の証拠ではない。

依頼924は [MIT の同期回路の説明](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/c5s1/)を参考に、同時更新と順次上書きを比べる固定模型。控えは更新前の値を示すための表現であり、実回路の部品や遅延の再現ではない。

依頼925は [AMD の高位合成のスケジュールと割当](https://docs.amd.com/r/2023.1-English/ug1399-vitis-hls/Understanding-High-Level-Synthesis-Scheduling-and-Binding)を参考にした固定模型。各演算を１刻とし、実ツール・面積・電力・実機速度を評価しない。

依頼926は [Analog Devices のファンアウトの説明](https://www.analog.com/media/en/technical-documentation/application-notes/294542582256114777959693992461771205an280.pdf) を参考にした固定負荷の模型。実部品の電流・容量・配線や遅延の評価ではない。

依頼927は [NIST の真空中の光速](https://www.nist.gov/si-redefinition/meet-constants)を 0.3 m/ns に丸めて使い、別の媒体の速度をその６割と仮定した模型。往復時間と処理時間を分けて比較し、実配線の速度・遅延は測定しない。

依頼928の Verilog 断片は [AMD の組合せ記述](https://docs.amd.com/r/en-US/ug901-vivado-synthesis/KEEP-Verilog-Example)と[レジスタの記述例](https://docs.amd.com/r/2024.1-English/ug901-vivado-synthesis/Flip-Flops-and-Registers-Coding-Examples)を参考にした。２値・固定操作・記憶の初期値０の模型であり、HDL シミュレーター・未知値・実機は未評価。

依頼929は [OpenLane の回路設計フロー](https://openlane2.readthedocs.io/en/dev/getting_started/newcomers/index.html)を参考に、固定の論理試験・合成・配置・配線と架空の面積・遅延を比較する。実ツール、SoC 全体、物理検証や製造可能性を検証しない。

依頼363の追加記録は [Computer History Museum の ENIAC](https://www.computerhistory.org/tdih/may/17/)、[IBM System/360](https://www.ibm.com/history/system-360)、[Intel 386](https://timeline.intel.com/1985/raising-the-bar-with-the-386)、[Barroso・Hölzle の倉庫規模計算機](https://research.google/pubs/the-datacenter-as-a-computer-an-introduction-to-the-design-of-warehouse-scale-machines/)を参照。真空管、互換性を持つ大型機群、高集積プロセッサー、多数の計算機の協調を４例で区別する。唯一の発展経路や歴史全体ではなく、自由な論述は評価しない。`tests/computing-history.test.js` は順序・誤答・旧記録を検査する。

操作、検証、評価の範囲は[今届いた信号から、計算台の灯りをつける](workshop-build-a-circuit-that-follows-the-inputs-audit.md)を参照。

操作、検証、評価の範囲は[クロックで動く計算台を組む](workshop-build-a-clocked-calculation-bench-audit.md)を参照。

操作、検証、評価の範囲は[測り台をつないで、配線後の時間を確かめる](workshop-check-the-circuit-after-wiring-audit.md)を参照。

操作、検証、評価の範囲は[二つの記憶石を同じ刻で交換する](workshop-prepare-two-transfers-for-one-clock-audit.md)を参照。

操作、検証、評価の範囲は[信号が届くまでの時間を測る](workshop-wait-until-the-signal-can-arrive-audit.md)を参照。

操作、検証、評価の範囲は[受け持つ灯りを分け、使った電力を調べる](workshop-share-the-load-without-wasting-power-audit.md)を参照。

操作、検証、評価の範囲は[真空管から倉庫規模まで、計算機の記録をたどる](workshop-follow-the-machines-through-the-ages-audit.md)を参照。

操作、検証、評価の範囲は[違う計算台に仕事を分ける](workshop-let-different-machines-share-the-work-audit.md)を参照。
