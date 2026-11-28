# AI-NLP：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.79–80。トピックは Non-core、例示成果の個別区分は原典にない。[追跡方法](coverage-status.md)に従い親子の重複は集計時に検討する。固定例は一般の言語解析・実装を評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | Non-core | 決定的・確率的文法 | 検証済み | 一通りの構造で扱える例と複数の構造に規則の確率を使う例を比較する。 |
| 2 | Non-core | 構文解析アルゴリズム | 部分 | 587・588で固定文法の解析を操作。任意の文法や一般の実装は未評価。 |
| 2a | Non-core | CFG と表による構文解析 | 検証済み | 二分の規則と語の規則を使って CYK の一語・二区間・全区間の表を作る。 |
| 2b | Non-core | 確率付き CFG と重み付き CYK | 検証済み | 同じ区間の二構造の重みを掛け、最大、合計、条件付きの割合を区別する。 |
| 3 | Non-core | 意味の表現 | 部分 | 121・682・1149で固定文の役割・論理・時間を比較。一般の意味表現は未評価。 |
| 3a | Non-core | 論理に基づく意味表現 | 検証済み | 量化の範囲を使い、使者ごとに別の門を許す読み方と共通の門を要求する読み方を比べる。 |
| 3b | Non-core | 意味役割 | 検証済み | 同じ出来事の能動・受け身と、渡す人と受け取る人が逆になる文を比較する。 |
| 3c | Non-core | 時間の表現 | 検証済み | 前後、時間の重なり、文に指定されない時間関係を選ぶ。 |
| 3d | Non-core | 信念・欲求・意図 | 検証済み | 話し手の信念、望み、意図の文を、外の状態や実行済みと区別する。 |
| 4 | Non-core | コーパスに基づく方法 | 検証済み | 公開試験分の集計単位と正解の用途を判断 |
| 5 | Non-core | N グラムと HMM | 検証済み | 観測語の二語モデルと、状態の遷移・観測の出力を持つモデルを使用 |
| 6 | Non-core | 平滑化・バックオフ | 検証済み | 加算後の分母と、直前の文脈を捨てた場合の確率を判断 |
| 7 | Non-core | 品詞付け・形態論 | 検証済み | 品詞と形態欄の違い、整数 ID および欠測を判断 |
| 8 | Non-core | 情報検索 | 部分 | 119・120で固定検索と重みを操作。実文書や一般の検索は未評価。 |
| 8a | Non-core | ベクトル空間モデル | 部分 | 120で固定語の重みを算出。一般のベクトル空間や正規化は未評価。 |
| 8a-i | Non-core | ベクトル空間・TF・IDF | 検証済み | 素の TF と ln 型 IDF、コサインで順位を組み立てる |
| 8b | Non-core | 適合率・再現率 | 検証済み | 正解数を別々の分母で割って二方法を比較 |
| 9 | Non-core | 情報抽出 | 検証済み | 役割・状態・根拠表現・判断保留を、原文から構造化した選択肢で判定 |
| 10 | Non-core | 機械翻訳 | 検証済み | 対訳に基づく系列変換を選び、否定の誤訳と参照訳との表層一致を比較 |
| 11 | Non-core | 文章の分類・カテゴリ化 | 部分 | 1144で固定手本による分類を操作。実文書や一般化は未評価。 |
| 11a | Non-core | 単語の袋による分類 | 検証済み | 回数の特徴で最近傍分類を行い、語順を失う効果を判定 |
| 12 | Non-core | 自然言語処理の深層学習 | 部分 | 459・901・1158で固定ベクトルや状態を比較。実言語での学習や一般化は未評価。 |
| 12a | Non-core | RNN | 検証済み | 状態の再帰更新、入力順、遠い時点への勾配を比較 |
| 12b | Non-core | Transformer | 検証済み | 因果マスク、softmax attention、位置、複数 head と残差を判定 |
| 12c | Non-core | 複数モダリティの埋込み | 検証済み | 共通空間、対照学習、コサイン検索と候補集合の限界を判断 |
| 12d | Non-core | 生成言語モデル | 検証済み | 次語の条件、貪欲選択と温度による確率抽選、根拠照合を判断 |

## 例示学習成果

| 番号 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|
| 1 | 決定的・確率的文法の比較 | ゲーム内の代替評価を検証済み | 構文の許否と候補に確率を付ける仕事を、固定の命令と曖昧な文で比較する。 |
| 2 | 古典・確率的構文解析を適用等 | ゲーム内の代替評価を検証済み | 直前の重みなしのCYKと、この重み付きの表で二つの構造を追い、最良と総確率を求める。 |
| 3 | 意味表現の難しさを特定 | ゲーム内の代替評価を検証済み | 複数の構造や範囲、時間関係と断定できない情報を短い文の例から特定する。 |
| 4 | 標準コーパスの利点と例 | ゲーム内の代替評価を検証済み | UD・WMT19・IMDbを課題に割り当て、比較の再現性を説明する選択 |
| 5 | 検索・翻訳・分類の技術を特定 | ゲーム内の代替評価を検証済み | 三種類の仕事それぞれに適切な出力と技術を割り当てる |
| 6 | TF-IDF の実装と分類器の訓練 | ゲーム内の代替評価を検証済み | 訓練限定の語彙・重み、最近傍のラベル、保持した試験を固定操作で組み立てる |

固定模型の前提は [AI の追加単位](ai-additional.md)・[DM-Unstructured](dm-unstructured.md) を参照。`tests/cyk-scroll.test.js`、`tests/weighted-cyk.test.js`、`tests/hmm-tags.test.js`、`tests/word-index.test.js` は各固定例を検査する。

依頼1331の追加例は３つの明示された日本語文を信念・希望・意図に分類し、文だけから実世界の状態や行動の実現を断定しない。[ACL の自然言語と心的状態の研究](https://aclanthology.org/W09-3708/)を参考にした固定例で、一般の文の意味解析や実際の主体の心的状態の推定は評価しない。`tests/agent-bdi-courier.test.js` は分類の９組合せと以前の記録の復元を検査する。

依頼1144は３語の語彙と各係２件の手本で、多項ナイーブベイズの事前確率と加算平滑化（各語に１）を計算する。語順が逆の伝言は同じ単語数のため同じ得点となる。`tests/text-bayes.test.js` は手計算による数値、語順、途中復元と達成を検査する。[scikit-learn の多項ナイーブベイズ](https://scikit-learn.org/stable/modules/naive_bayes.html#multinomial-naive-bayes)を参照。２件の試験は手本そのもので、残りも設計済みの固定例であり、独立な実データの汎化性能を測らない。

1144の追加比較では、試験対象の「火・ない」を薬の手本にも加えた場合を操作する。手本数による事前確率と単語の確率が変化し、同じ伝言の判定は火から薬に変わる。試験例を学習に含めた結果を未知例への性能とみなせない点を示す。[scikit-learn のデータ漏洩の説明](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage)を参照。これは単一の固定例で、漏洩の影響の大きさを一般化しない。追加比較は従来の達成条件に含めない。

依頼1149は２出来事の前後を異なる表現から選び、記録に順序がない場合を不明として保持する。[Ning らの時間順序に関する研究](https://aclanthology.org/2020.emnlp-main.88/)を参考にするが、４つの文章は本教材の架空例である。`tests/temporal-language.test.js` は４文と全選択肢、復元と達成を検査する。一般の自然言語、同時・継続・反復・曖昧な時刻などは扱わない。

依頼1150は２人の旅人と２人の案内人の関係を操作し、各旅人に案内人がいる場合と、全旅人に共通の案内人がいる場合を比較する。[Stanford Encyclopedia の量化の範囲](https://plato.stanford.edu/entries/compositionality/)を参照。`tests/quantifier-scope.test.js` は16配置について別式で真偽を照合し、復元・達成を検査する。対象は固定された有限集合であり、一般の自然言語を自動変換しない。

依頼1151は [UD English EWT の公開統計](https://universaldependencies.org/treebanks/en_ewt/)（UD 2.18）から、代名詞52・限定詞22の見出し語と重複５を参照し、７語を比較する。和集合は69種類。`tests/ud-corpus.test.js` は転記した７語の分類、集合の計算、復元と達成を検査する。掲載統計の部分的な再構成であり、元文章の自動分析や独立した注釈検証は行わない。注釈と文章の利用条件・出典は [出典と素材](sources-and-assets.md) に記録する。

依頼1158は [CLIP 論文](https://arxiv.org/abs/2103.00020)の画像・文章を別々に符号化して共通空間でコサイン類似度を比べる仕組みを参考にする。座標は教材用の架空値で、モデルの出力ではない。`tests/multimodal-embedding.test.js` は６条件の順位と同点、保存と達成を検査。候補を欠く場合に最高の候補も正解とは限らない。訓練・ソフトマックス・実画像の認識は扱わない。

操作、検証、評価の範囲は[語をつなぐ規則から、文の形を調べられました](workshop-build-a-sentence-one-adjacent-span-at-a-time-audit.md)を参照。

操作、検証、評価の範囲は[遠眼鏡を使ったのは誰か、二つの読み方を比べられました](workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence-audit.md)を参照。

操作、検証、評価の範囲は[知らせの意味を、役割、時間、話し手の考えに分けられました](workshop-read-who-did-what-and-what-a-messenger-only-intends-audit.md)を参照。

操作、検証、評価の範囲は[言語資料の注釈を比べた](workshop-count-tagged-words-across-language-archives-audit.md)を参照。

操作、検証、評価の範囲は[記録のない語と見えない品詞を扱った](workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags-audit.md)を参照。

操作、検証、評価の範囲は[役に立つ知らせの順位と見逃しを調べた](workshop-rank-notices-by-rare-words-and-measure-what-was-missed-audit.md)を参照。

操作、検証、評価の範囲は[伝言から品と受け渡しの状況を読み取った](workshop-extract-who-carried-what-and-whether-it-arrived-audit.md)を参照。

操作、検証、評価の範囲は[訳文が門番に正しい指示を届けるか確かめた](workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high-audit.md)を参照。

操作、検証、評価の範囲は[手本から知らせを係に分ける仕組みを作った](workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones-audit.md)を参照。

操作、検証、評価の範囲は[伝言の前の言葉を記憶しながら読んだ](workshop-carry-a-fading-record-of-earlier-words-audit.md)を参照。

操作、検証、評価の範囲は[必要な前の言葉を選んで重ねた](workshop-use-the-right-earlier-words-with-masked-attention-audit.md)を参照。

操作、検証、評価の範囲は[絵と文章の似た特徴を組み合わせた](workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label-audit.md)を参照。

操作、検証、評価の範囲は[書かれた知らせを台帳で確かめた](workshop-choose-how-to-generate-a-notice-and-check-what-it-claims-audit.md)を参照。
