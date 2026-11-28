# AI-Vision：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.82–83。トピックは Non-core、例示成果の個別区分は原典にない。[追跡方法](coverage-status.md)に従い親子の重複は集計時に検討する。固定画素は実画像の認識性能を保証しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | Non-core | コンピュータビジョン | 部分 | 141・230〜233で固定画素の変化・分割・動きを操作。実画像や一般の認識は未評価。 |
| 1a | Non-core | 画像の取得・表現・処理 | 検証済み | 光学像、格子化と量子化、隣接差による境界を順に判断 |
| 1b | Non-core | 形状表現・物体認識・領域分割 | 検証済み | 三つの分割で形の候補領域を決定し、用途と誤りを区別 |
| 1c | Non-core | 動きの分析 | 検証済み | 画素差の対応、背景の見かけの移動の補正、遮蔽時の保留を判断 |
| 1d | Non-core | 生成モデル | 検証済み | 拡散型の学習・逆向き生成、条件付き復元で一意に決まらない点を判定 |
| 2 | Non-core | 音・音声認識 | 検証済み | 環境音と語列の認識を、区間ごとの特徴や重なりから区別 |
| 3 | Non-core | 触覚・固有感覚 | 検証済み | 同じ関節位置と異なる接触を識別し、触覚を格子に写す |
| 4 | Non-core | その他の感覚 | 検証済み | 嗅覚に相当する多センサーの反応を比較し、識別不能を判断 |
| 5 | Non-core | 認識のモジュール性 | 検証済み | 特徴取得と統合の責務を区別し、欠測を経過として残す |
| 6 | Non-core | パターン認識の手法 | 部分 | 118・231・661で指標・分類と畳み込みの固定例。一般の手法と実用性能は未評価。 |
| 6a | Non-core | 分類と品質指標 | 検証済み | 手法を比較し、混同行列から正解・適合率・再現率を判断 |
| 6b | Non-core | 統計的手法 | 検証済み | ラベル別の経験平均と距離を使う最近重心を比較 |
| 6c | Non-core | 深層学習 | 検証済み | 畳み込み、プーリング、出力、訓練と試験をつなぐ |

## 例示学習成果

| 番号 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|
| 1 | 画像・物体認識の意義と応用 | ゲーム内の代替評価を検証済み | 文字、工業、顕微鏡に必要な識別・位置・計数を区別 |
| 2 | ３種類以上の領域分割を比較 | ゲーム内の代替評価を検証済み | しきい値、エッジ、領域拡張を状況と特徴・限界に割り当てる |
| 3 | ２次元物体認識を実装 | ゲーム内の代替評価を検証済み | 閉じた輪郭・領域面積・穴で二次元の物体を分類する固定操作で代替 |
| 4 | 音・音声・話者認識を区別 | ゲーム内の代替評価を検証済み | 同じ語を話す別人、環境音、重なりを使い、波形の用途別処理を比較 |
| 5 | 感覚間のデータ変換の例 | ゲーム内の代替評価を検証済み | 触覚から二次元画像、視覚から聴覚の二例で情報保持と損失を判断 |
| 6 | 実データから特徴抽出を実装 | ゲーム内の代替評価を検証済み | 実試験資料の一行から隣接差を閾値で選び、境界特徴抽出の操作で代替 |
| 7 | 特徴から高次の知覚を実装 | ゲーム内の代替評価を検証済み | 線分の共同端点をつないで輪郭を作り、穴を含む物体の判断へ渡す |
| 8 | 分類と定量評価を実装 | ゲーム内の代替評価を検証済み | 最近傍と最近重心の固定手順を選び、混同行列を使う代替 |
| 9 | 特徴抽出を別方式と比較 | ゲーム内の代替評価を検証済み | 同じ実標本で64特徴と16平均特徴を定量比較 |
| 10 | ３種類以上の分類手法を説明 | ゲーム内の代替評価を検証済み | 規則・最近傍・最近重心の前提と長短を固定選択で比較 |
| 11 | 深層学習による視覚問題を実装・評価 | ゲーム内の代替評価を検証済み | 実走行の混同行列を使い、固定選択で構成と評価を行う代替 |

前提は [AI の追加単位](ai-additional.md) を参照。`tests/threshold-segmentation.test.js`、`tests/region-growing.test.js`、`tests/shape-features.test.js`、`tests/block-motion.test.js` は各固定模型を検査する。

依頼930は [Google の音分類](https://developers.google.com/edge/mediapipe/solutions/audio/audio_classifier)と [NIST の音声・話者認識の区別](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=151431)を参考に、既知ラベルから課題と出力を選ぶ固定模型。音声データの処理、未知話者、精度や本人確認は評価しない。

依頼931は [IEEE Robotics のセンサーの説明](https://www.ieee-ras.org/ras-university/?ras_page=docs%2Fchap2_sensing%2Fsensors-and-sensing.html)を参考に、軸の送り位置と指先の接触を比較する固定模型。実センサーや物体の形・力・すべりを評価しない。

依頼932は [視覚と触覚を組み合わせた物体認識の研究](https://link.springer.com/article/10.1186/s40638-017-0058-2)を参考にした固定規則の模型。論文の認識モデルを再現せず、実データの特徴抽出・学習・性能は評価しない。

依頼933は [距離情報の音による提示の研究](https://arxiv.org/abs/2304.05462)を参考に、視覚的な灯りの数を音高に対応させる固定模型。ユーザー操作による合成音と文字の代替を用い、論文の方式・実利用者の聞こえ方・実際の距離測定を評価しない。

依頼934は [NIST の化学センサー配列の研究](https://www.ctcms.nist.gov/~davydov/12Dattoli_SnO2%20sensors_Nanoscale_4.pdf)を参考に、架空の二値の反応表と候補を照合する模型。実センサーの信号・環境の影響・学習や未知試料への性能は評価しない。

依頼935は [scikit-learn の近傍分類](https://scikit-learn.org/stable/modules/neighbors.html)を参考に、４×４の画素から幅と高さを抽出し、規則・１近傍・重心を比較する模型。訓練４件と評価４件は架空かつ小規模で、汎化性能や自由な実装能力は評価しない。

依頼936は [UCI 手書き数字](uci-digits.md)の元データの訓練・評価ファイルから抽出した数字０・１・８の標本を用い、画素特徴とブロック平均、最近傍と重心を比較する。画像は原画像ではなく既に正規化・集計済みで、少数の標本と可視の評価結果では実用性能を示せない。

操作、検証、評価の範囲は[取り込んだ画像から数字の境目を見つけた](workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences-audit.md)を参照。

操作、検証、評価の範囲は[像の特徴に合わせて三つの切り分け方を使った](workshop-split-pictures-by-brightness-boundaries-and-connected-regions-audit.md)を参照。

操作、検証、評価の範囲は[小さな線から形を作り、輪のある札を見分けた](workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile-audit.md)を参照。

操作、検証、評価の範囲は[二枚の像で荷台の動きを追った](workshop-track-a-cart-in-two-frames-and-remove-background-motion-audit.md)を参照。

操作、検証、評価の範囲は[残った絵と生成した修復案を区別した](workshop-compare-generated-repairs-with-the-details-that-survived-audit.md)を参照。

操作、検証、評価の範囲は[鳴った物と話した内容と声の主を分けて聞いた](workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately-audit.md)を参照。

操作、検証、評価の範囲は[触れた場所を絵に、灯の位置を音に変えた](workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones-audit.md)を参照。

操作、検証、評価の範囲は[感覚を分けて調べ、足りないときは確かめ直した](workshop-combine-separate-sense-reports-and-keep-conflicting-evidence-audit.md)を参照。

操作、検証、評価の範囲は[同じ手書き資料で特徴と分類の方法を比べた](workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags-audit.md)を参照。

操作、検証、評価の範囲は[深層学習の読み取りを学ぶ前後と別方式で比べた](workshop-train-and-check-a-convolutional-network-on-written-digits-audit.md)を参照。
