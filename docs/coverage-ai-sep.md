# AI-SEP：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.75–76。[追跡方法](coverage-status.md)に従う。原典の応用は特定の実問題を要し、KA Core の追加応用は CS Core と異なる分野を選ぶ。架空の固定例と Iris データの演習だけでは実応用の分析を満たさない。親子の重複は集計時に検討する。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 特定の問題・分野での AI 応用 | 部分 | 705の医療予測研究と1042の画像分類研究の限られた結果を比較。実応用の一貫した定式化と運用評価は未評価。 |
| 1a | CS Core | 特定の応用の問題設定と評価 | 部分 | 122は架空の配達予測の工程、549・550は実測 Iris の一部の分類と評価。実際の応用の設定と運用評価は未対応。 |
| 1a-i | CS Core | 仕様不足・不適切な問題への対処 | 検証済み | 費用と支援の必要性を区別し、目的・時間・運用の制約を先に定義 |
| 1b | CS Core | データの入手・不足・品質 | 部分 | 122で架空の準備工程。実応用での入手と不足は未評価。 |
| 1b-i | CS Core | データの基本的な整形・前処理 | 検証済み | 単位、重複、欠測を扱い、整形の規則を訓練と試験で分ける |
| 1b-ii | CS Core | データ集合の偏り | 検証済み | 記録収集の地区別の選択と観測者に限った割合を区別 |
| 1c | CS Core | アルゴリズムの偏り | 検証済み | 費用という代理目標が支援候補選択に影響する機序を実研究で判定 |
| 1d | CS Core | 評価の偏り | 検証済み | 全体指標と群別指標および対象の正解の違いを判断 |
| 1e | CS Core | 応用の社会的影響の評価 | 検証済み | 選定構成の試算と実際の受給・効果を区別 |
| 2 | CS Core | 展開済み深層生成モデル | 部分 | 457・458で架空の生成と復元を操作。実モデルの全体像と用途は未評価。 |
| 2a | CS Core | 展開済み画像生成モデルの概要・用途・欠点 | 検証済み | Stable Diffusion v1-4 の提供資料に基づき用途と構成関係の失敗を比較 |
| 2b | CS Core | 展開済み大規模言語モデルの概要・用途・欠点 | 検証済み | Gemma 3 の公開資料を用い、生成する用途と根拠のない要約を照合 |
| 3 | CS Core | AI の社会的影響の概要 | 部分 | 118・457・620で公平性、データ抽出、説明を扱う。影響全体の体系的説明は未評価。 |
| 3a | CS Core | 倫理 | 検証済み | 機会、誤りの負担、個人データの目的と異議や訂正を比較 |
| 3b | CS Core | 公平性 | 検証済み | 支援の機会、集団別の見逃し率、候補件数との関係を比較 |
| 3c | CS Core | 信頼と説明可能性 | 検証済み | 加点の寄与と訂正後の点を追い、因果や精度を別扱いにする |
| 3d | CS Core | 学習データの利用とプライバシー | 検証済み | データの最小化、学習済み出力の情報漏れの可能性、削除範囲を判定 |
| 3e | CS Core | 人の自律性・監督・法規制 | 検証済み | 人の申し出と判断を残し、高リスク AI の監督を扱う EU 規則の内容を識別 |
| 3f | CS Core | 持続可能性 | 検証済み | 電力・時間・電力量を区別し、比較の機能と運用条件をそろえる |
| 4 | KA Core | 別分野の追加 AI 応用 | 部分 | 1042で画像分類の研究結果を比較。異なる分野の実応用を一貫して定式化・評価する範囲は未確認。 |
| 4a | KA Core | 異なる分野での問題設定と評価 | 未照合 | 追加の実応用は未確認。 |
| 4a-i | KA Core | 追加応用の仕様不足への対処 | 検証済み | 実在の一世帯消費データを使う予測で、対象と単位・時点・利用目的を定義 |
| 4b | KA Core | 追加応用のデータ入手・不足・品質 | 未照合 | 異なる分野の実応用は未確認。 |
| 4b-i | KA Core | 追加応用の前処理 | 検証済み | 実ファイルから時刻、欠測、１時間の集約の条件を選ぶ |
| 4b-ii | KA Core | 追加応用のデータの偏り | 検証済み | 一軒という対象範囲と時期別の欠測への選択の偏りを確認 |
| 4c | KA Core | 追加応用のアルゴリズムの偏り | 検証済み | 前日・前週を写す規則の高負荷での強い過小傾向を確認 |
| 4d | KA Core | 追加応用の評価の偏り | 検証済み | 時系列の選択と試験、全体と負荷別、平均と件数を区別 |
| 4e | KA Core | 追加応用の社会的影響 | 検証済み | 電力の予測誤差に伴う供給・費用・住民への影響を比較 |
| 5 | KA Core | 展開済み深層生成モデルの追加的な理解 | 部分 | 457〜459で生成・復元・注意の限定例を操作。実モデルとの接続は未評価。 |
| 5a | KA Core | 画像生成の仕組みと attention | 検証済み | 潜在拡散の流れと、絵から文を見るクロスアテンションの数値を判定 |
| 5b | KA Core | 言語モデルの仕組みと attention | 検証済み | 自己回帰の一連の処理と局所・全体の因果 attention、長い文章の評価を判定 |
| 5c | KA Core | 基盤モデルの利用と大量データ学習の利点・問題 | 検証済み | 指示、検索した資料、追加調整を使い分け、規模・偏り・権利・欠点の広がりを判断 |
| 6 | KA Core | AI の社会的影響の分析・議論 | 部分 | 118・457・620の限定例を比較。実応用の影響全般と自由な議論は未評価。 |
| 6a | KA Core | 倫理の分析と議論 | 検証済み | 顔の分類が必要かを代替手段・参加者の選択・影響から判断 |
| 6b | KA Core | 公平性の分析と議論 | 検証済み | 実研究の交差集団別誤り、最大値と対象範囲、原因の限界を説明 |
| 6c | KA Core | 信頼・説明可能性の分析と議論 | 検証済み | 集団別評価、個別説明、忠実度と過信、異議の別々の役割を判断 |
| 6d | KA Core | 学習データとプライバシーの分析 | 検証済み | 原本、派生資料、モデル出力の情報管理と共有停止を比較 |
| 6e | KA Core | 自律性・監督・法の分析 | 検証済み | EU AI 規則の監督要件を踏まえ、形式的な配置と実際の変更権限を検討 |
| 6f | KA Core | 持続可能性の分析 | 検証済み | 実測の作業別推論エネルギーから回数・排出を試算し、比較境界と仮定を判断 |

## 例示学習成果

原典は個々の成果に Core 区分を付けていない。

| 番号 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|
| 1 | 実問題を入力・前処理・表現・手法・評価を含む AI 解法として定式化 | ゲーム内の代替評価を検証済み | 実在の支援配分問題を題材に、独立の必要性確認・特徴表・比較手法・指標を選ぶ代替 |
| 2 | 実 AI 応用の倫理・公平性・偏り・信頼・説明可能性を分析 | ゲーム内の代替評価を検証済み | 実研究の偏りと機会の差を読み、倫理、説明と信頼、訂正を固定候補で分析 |
| 3 | 現在の生成モデルの失敗と応用への影響を説明 | ゲーム内の代替評価を検証済み | 文章の追加・否定の誤りと画像の構成失敗を、案内や下書きへの影響とともに判断 |

`tests/fairness.test.js`、`tests/generated-scroll.test.js`、`tests/image-denoise.test.js`、`tests/attention-mirror.test.js`、`tests/iris-explanation.test.js` は各固定例を検査し、実応用での性能や安全性を証明しない。

依頼1042は [Gender Shades 論文](https://proceedings.mlr.press/v81/buolamwini18a.html)の表４に基づき、2017年の３分類器と PPB の全体正分類率・４集団の誤分類率を比較する。対象は６か国の議員1,270人の画像、性別ラベルは外見に基づく二分法であり、性自認の判定や現在の製品・全人口への一般化はできない。実際の画像や学習データを使用せず、学習データの構成や誤りの原因を断定しない。`tests/face-audit-study.test.js` は原典表４の数値、４集団の最大、途中記録と達成を検査する。

依頼1065は [D’Amour らの論文](https://jmlr.org/papers/volume23/20-1335/20-1335.pdf) 表１の画像分類の平均正解率とモデル間標準偏差を使用する。２種類のモデル群をそれぞれ通常画像、ImageNet-C の強度５の４変化、ObjectNet で調べる。標準偏差はモデル間の散らばりであり、個別予測の誤差や信頼区間ではない。ObjectNet は対象クラスも異なり、ImageNet 全体との平均の単純比較を避ける。公開済み集計値のみであり、実モデルの実行や特定用途での安全性の評価は行わない。

操作、検証、評価の範囲は[支援を届ける仕事の目的と試し方を決めた](workshop-define-an-ai-assistance-task-around-need-and-check-its-performance-audit.md)を参照。

操作、検証、評価の範囲は[記録をそろえ、まだ記録されていない人を確かめた](workshop-clean-support-records-and-keep-track-of-whose-data-is-missing-audit.md)を参照。

操作、検証、評価の範囲は[全体の数に隠れた支援の見逃しを見つけた](workshop-check-the-prediction-target-and-measure-whose-need-was-missed-audit.md)を参照。

操作、検証、評価の範囲は[支援の予測が人に与える影響と見直し方を調べた](workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal-audit.md)を参照。

操作、検証、評価の範囲は[候補の点数が変わった理由をたどった](workshop-trace-a-candidate-score-and-know-what-its-explanation-proves-audit.md)を参照。

操作、検証、評価の範囲は[生成した下絵の位置や数を確かめた](workshop-use-an-image-generator-for-a-draft-and-check-relationships-audit.md)を参照。

操作、検証、評価の範囲は[生成した文章と絵が用途に合うか確かめた](workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail-audit.md)を参照。

操作、検証、評価の範囲は[使う記録を絞り、学習後の情報の扱いを確かめた](workshop-use-only-the-records-needed-and-protect-the-training-data-audit.md)を参照。

操作、検証、評価の範囲は[人が見直せる運用と、電気を使う量を確かめた](workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy-audit.md)を参照。

操作、検証、評価の範囲は[一軒の、次の１時間の電力を予測する仕事を決めた](workshop-define-what-the-next-hours-power-forecast-must-answer-audit.md)を参照。

操作、検証、評価の範囲は[消費記録を時刻でまとめ、欠けた時間を区別した](workshop-keep-power-outages-missing-and-build-an-hourly-record-audit.md)を参照。

操作、検証、評価の範囲は[実際の電力記録で時期と高い消費の予測を比べた](workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks-audit.md)を参照。

操作、検証、評価の範囲は[描いている場所から、文の必要な語を参照した](workshop-condition-image-generation-on-the-words-that-matter-at-a-location-audit.md)を参照。

操作、検証、評価の範囲は[離れた言葉を見ながら次の語を作る仕組みを調べた](workshop-follow-local-and-global-attention-while-generating-a-long-notice-audit.md)を参照。

操作、検証、評価の範囲は[共通の基盤模型を仕事ごとに使い分けた](workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone-audit.md)を参照。

操作、検証、評価の範囲は[人の写真を分類する必要と公平さを考えた](workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it-audit.md)を参照。

操作、検証、評価の範囲は[監督する人の操作と、学習資料の管理を点検した](workshop-audit-data-access-and-make-human-supervision-able-to-intervene-audit.md)を参照。

操作、検証、評価の範囲は[AIの使用回数と、電気や排出の範囲を調べた](workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle-audit.md)を参照。
