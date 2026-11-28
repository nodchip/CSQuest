# SPD-Interactive：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.308–309。[既存の調査](spd-interactive.md)と実装を照合。すべて Non-core。[追跡方法](coverage-status.md)の「未照合」は未実装の証拠ではない。子項目がある親を重複計上しない。実際の分析サービス、プログラミング、量子サービスの使用能力は評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応と限界 |
| --- | --- | --- | --- | --- |
| 1a | Non-core | データ分析プラットフォームとノートブック | 検証済み | Jupyter、Colab、R、SPSS、Observable等を言語・実行・保存と対話で比較し、実行順を確認 |
| 1b-本体 | Non-core | クラウド SQL・データ分析基盤 | 検証済み | SQLを使う管理サービスと、読んだ量・権限・費用、当地の実SQLite問い合わせの違いを判断 |
| 1b-i | Non-core | Spark 等の分散処理 | 検証済み | 分割して数と合計を算出し、結果の移動と統合、平均の重みを判断 |
| 1b-ii | Non-core | データ可視化 | 検証済み | 件数と割合、軸・単位、元の値と視覚表示の対応を選ぶ |
| 1c | Non-core | データに基づく対話型プレゼンテーション | 検証済み | 図表の切替と説明、選んだ条件と元の数字、結論と限界をつなぐ |
| 1d-i | Non-core | 低遅延が必要な描画ツール | 検証済み | 入力から画面の更新まで、次のフレームに表示する処理と終わった後の描画を分ける |
| 1d-ii | Non-core | 低遅延が必要なグラフィック設計ツール | 検証済み | 動いている間の簡易表示、保存する形・取り消しと後の精密処理を考える |
| 2a | Non-core | 生成 AI・大規模言語モデルへのプロンプト | 検証済み | 目的、根拠にできる入力、出力の欄と制約、未定の扱いを指定する |
| 3a | Non-core | 量子機械での論理演算のプログラム | 検証済み | 量子ビット、重ね合わせ、Hと制御反転、測定と状態を扱う |
| 3b | Non-core | 量子サービス API | 検証済み | 回路、バックエンドと観測回数、受付番号、状態、得られた分布を扱う |
| 3c | Non-core | 信号・フーリエ解析と音声・無線の処理 | 検証済み | 合成信号の離散フーリエ変換で定数と二つの周波数成分を分離し、標本化間隔・周波数分解能・折り返しを判断 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
| --- | --- | --- | --- | --- |
| 1 | Non-core | 大規模データを対話的に分析 | ゲーム内の代替評価を検証済み | 実SQLite20万行で、条件と集計を変えて四区分を比較し、二分割の合成を照合 |
| 2 | Non-core | 演奏の伴奏を作る | ゲーム内の代替評価を検証済み | 固定の原曲と120 BPMの４拍を Web Audio で合成し、伴奏のある拍、休み、重ねた出力の最大値を確認 |
| 3 | Non-core | 報道目的の物語を構成するノートを作る | ゲーム内の代替評価を検証済み | ニュースの要点、比較できる条件、計算のセル、欠落と出所を読者がたどれる順に組む |
| 4 | Non-core | データを用いて探索的な図を作る対話型コードを実装 | ゲーム内の代替評価を検証済み | 実ブラウザーで件数と割合を切り替え、最大の港の変化と表とグラフの一致を照合 |
| 5 | Non-core | LLM を用いるプログラムを作る | ゲーム内の代替評価を検証済み | 固定の依頼文と模擬返答を使い、欄・値・原本を照合して不適合の返答を保留 |
| 6 | Non-core | AI と人が開発したプログラムを比較 | ゲーム内の代替評価を検証済み | 同じ仕様と重複・空欄のテストで２案の出力を比べ、両方の正確さと比較の限界を判断 |
| 7 | Non-core | 画面なしで人と対話するシステムを実装 | ゲーム内の代替評価を検証済み | 三つの触って区別できる操作、音声の案内、聞き直しと取り消しの状態遷移を照合 |
| 8 | Non-core | 対話型分析と構築されたパイプライン等を比較 | ゲーム内の代替評価を検証済み | 探索の条件変更・可視化と、規則・入力・版・結果・例外を残す反復処理を比較 |
| 9 | Non-core | ノートブックでプログラムを書く | ゲーム内の代替評価を検証済み | Jupyter NotebookClientで２回の新規カーネルを実行し、再計算前の古い値と再計算後の値を照合 |
| 10 | Non-core | 量子プラットフォームでゲートの結果を示す | ゲーム内の代替評価を検証済み | Qiskit 2.6.2の状態ベクトルで00と11が各約0.5、1000回の再現可能な標本が485・515、Hを２回で０と照合 |

357 は森の２・６と村の４・８を使い、場所の変更後に前の頁を再実行しなければ古い結果が残る例。175 は４点変換の２入力を扱う。根拠と条件は[既存の調査](spd-interactive.md)と [FFT の実装](../src/fft-four.js)を参照。

840は架空の東100件中20件、西20件中8件と北の未報告を使い、件数と割合、表示範囲と図の更新、記事の見出し・不明点を操作する。１週間の固定集計であり、実取材や一般的な因果推論を評価しない。[CDC: Data Visualization](https://stacks.cdc.gov/view/cdc/136868/cdc_136868_DS1.pdf) を参照。

841は架空の２候補に共通の３件の事前試験と２件の追加試験を実行し、期限の同時・端の不一致を発見して修正版を再試験する。由来は比較後に提示し、固定例から一般的な優劣は主張しない。実際の人・AI を計測せず、自由なコード生成や実運用の品質は未評価。[NIST AI RMF Measure](https://airc.nist.gov/airmf-resources/playbook/measure/) を参照。

842は３種類の合成音を４拍・８位置に置き、テンポに基づく時間間隔で２小節を Web Audio に予約する。音は利用者の操作時に限り、停止と音なしの操作を用意する。ブラウザー・音声機器・他者の演奏との同期やライブコーディングは評価しない。[MDN Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques) を参照。

843は６入力を１刻後に描く方式と４・８刻でまとめる方式を比較。入力・画面のずれと最終的な順序を操作し、後者の待ち時間は４・３・２・１・０・３刻。実機の遅延・軌跡の精度や実装全般は評価しない。[W3C Pointer Events](https://www.w3.org/TR/pointerevents3/) を参照。

操作、検証、評価の範囲は[計算のページを順に動かし、最初から同じ順番で札を並べよう](workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel-audit.md)を参照。

操作、検証、評価の範囲は[たくさんの札を所ごとに集計し、正しい平均を出そう](workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis-audit.md)を参照。

操作、検証、評価の範囲は[手で調べた集計を、次の日も同じ条件で計算できるようにしよう](workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline-audit.md)を参照。

操作、検証、評価の範囲は[遅れた回数と割合を切り替え、どの港が多いか確かめよう](workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset-audit.md)を参照。

操作、検証、評価の範囲は[港の変化を、調べた数字と確かめられる根拠で説明しよう](workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty-audit.md)を参照。

操作、検証、評価の範囲は[絵を描く途中でも、見える反応を遅らせずに線を残そう](workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes-audit.md)を参照。

操作、検証、評価の範囲は[鐘の節を聞き、拍に合う伴奏を作ろう](workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase-audit.md)を参照。

操作、検証、評価の範囲は[知らせをまとめる補助役に頼み、返事を確かめよう](workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant-audit.md)を参照。

操作、検証、評価の範囲は[二つの集計案を、重なった札と空欄で比べよう](workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases-audit.md)を参照。

操作、検証、評価の範囲は[画面を見ず、音と操作で出航案内を確かめよう](workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel-audit.md)を参照。

操作、検証、評価の範囲は[二つの量子ビットで、測るときの組み合わせを調べよう](workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation-audit.md)を参照。

操作、検証、評価の範囲は[量子回路の試験を頼み、番号から結果を受け取ろう](workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report-audit.md)を参照。

操作、検証、評価の範囲は[混じった音の記録から、もとの高さを分けて調べよう](workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis-audit.md)を参照。
