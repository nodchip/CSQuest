# GIT-Visualization：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.156–157。すべて KA Core。[追跡方法](coverage-status.md)に従い、原典の親・子項目と例示学習成果を区別する。親子は集計時に重複する。既存例の前提は [記録](git-visualization.md) を参照。固定した図の操作は、一般の設計能力や実利用者による評価の完了を意味しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 科学データの可視化と情報可視化 | 検証済み | 物理空間に結び付いた測定と、分類による抽象的な集計を比較 |
| 2 | KA Core | 可視化技法 | 部分 | 統計・文字・空間・場・体積の固定例は子を参照。一般の技法は未評価。 |
| 2a | KA Core | 統計的可視化 | 検証済み | 折れ線、散布図、ヒストグラム、棒の役割を対応し区間を集計 |
| 2b | KA Core | テキスト可視化 | 検証済み | 回数と正規化した頻度の表示、前後の文で意味を確認する方法を選ぶ |
| 2c | KA Core | 地理空間可視化 | 検証済み | 同じ緯度区間の異なる投影と面積・角度、コロプレス図の分母を判断 |
| 2d | KA Core | ２・３次元スカラー場 | 検証済み | 位置と単一値、格子上の補間、断面・等値線・等値面を判断 |
| 2e | KA Core | ベクトル場 | 検証済み | 矢印の向きと大きさ、オイラー近似と連続した流線を比較 |
| 2f | KA Core | 直接ボリュームレンダリング | 検証済み | 転送関数、前からのアルファ合成、視線サンプリングを数で比較 |
| 3 | KA Core | 可視化のパイプライン | 部分 | データの構造化・視覚的対応・表示変換の固定例は子を参照。一般の流れは未評価。 |
| 3a | KA Core | データの構造化 | 検証済み | 単位、重複、未測定、集計のキーを整える順を選ぶ |
| 3b | KA Core | データから視覚表現への対応 | 検証済み | 位置・長さ・順序を持つ色尺度と数値の意味を割り当てる |
| 3c | KA Core | 表示変換・フィルター・選択 | 検証済み | 移動、拡大、絞り込み、選択の役割を区別 |
| 4 | KA Core | 一般的なデータ形式 | 検証済み | CSV・JSON・GeoJSON・GeoTIFF・netCDF・HDF5を用途へ割り当てる |
| 5 | KA Core | 高次元データの扱い | 部分 | 統計処理と知覚的表現の固定例は子を参照。一般の高次元データは未評価。 |
| 5a | KA Core | 高次元データの統計的処理 | 検証済み | 四軸の主成分の分散の保持と落ちる特徴を評価 |
| 5b | KA Core | 高次元データの知覚的表現 | 検証済み | 平行座標の線・軸と、共通尺度の小分割図を使い分ける |
| 6 | KA Core | 視覚的抽象化の知覚・認知の基礎 | 部分 | 光学系・色・群化は子を参照。認知と知覚全般は未評価。 |
| 6a | KA Core | 人間の光学系 | 検証済み | 角膜・水晶体から網膜への集光と、光量・受光細胞で見え方が変わることを判断 |
| 6b | KA Core | 色理論 | 検証済み | 光の色の成分と線形sRGBの相対輝度を分け、背景との違いを確認 |
| 6c | KA Core | ゲシュタルト理論 | 検証済み | 近接・類似・共通領域の手掛かりと競合を比較 |
| 7 | KA Core | 可視化の設計と評価 | 部分 | 目的・アクセシビリティ・符号化・誤解の固定例は子を参照。一般の設計と実利用者による評価は未評価。 |
| 7a | KA Core | 可視化の目的 | 検証済み | 分析、伝達、展示の目的と対象者を区別 |
| 7b | KA Core | アクセシビリティ | 検証済み | 色以外の符号、図の説明と表、読み上げ・キーボード・拡大を判定 |
| 7c | KA Core | 視覚的符号化の適切さ | 検証済み | 量は棒の長さ、狭い値の変化は明示した点・線の範囲を選ぶ |
| 7d | KA Core | 誤解を招く可視化 | 検証済み | 48/50の棒を０と45から伸ばす場合の比と、軸を隠す影響を計算 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | データ可視化と情報可視化を比較 | ゲーム内の代替評価を検証済み | 位置の関係を保持する図と名前別集計図を、同じ目的では使えない理由とともに選択 |
| 2 | KA Core | 基本的な可視化アルゴリズムを利用 | ゲーム内の代替評価を検証済み | 固定の区間への度数集計とサンプリングを操作する代替 |
| 3 | KA Core | 可視化アルゴリズムの精度・性能のトレードオフを比較 | ゲーム内の代替評価を検証済み | 全点・等間隔・区間の極値で、点数とピーク保持、調べる量を比較 |
| 4 | KA Core | データ・課題・対象者に合う可視化を設計 | ゲーム内の代替評価を検証済み | 目的ごとに問い、尺度、数値の意味と対象者に合う図を組む |
| 5 | KA Core | 目的に対する可視化の有効性を分析 | ゲーム内の代替評価を検証済み | 同じ値でも見える比が変わることと、目的別の有効性を判断 |
| 6 | KA Core | 可視化の有用性を評価する手順を設計 | ゲーム内の代替評価を検証済み | 同じ課題、順序の分散、参加者、正答・時間・限界を組み立てる代替 |
| 7 | KA Core | 科学・医療・数学・流れ・空間分析の応用例を特定 | ゲーム内の代替評価を検証済み | ５分野の入力資料と見たい内容を等値線、断面、関数、流線、地図に割当てる |

関連検査には `tests/visualization.test.js`、`tests/histogram.test.js`、`tests/clustering.test.js`、`tests/color-mixing.test.js` がある。各模型の範囲を検査し、可視化全体の有効性や実利用者による評価を保証しない。

依頼1162は [MIT のベクトル解析](https://ocw.mit.edu/courses/res-18-001-calculus-fall-2023/mitres_18_001_f17_ch15.pdf)を参考に、外向き・回転・鞍の３場を格子上の矢印で表示し、オイラー法で粒の有限ステップを計算する。正規化は描画だけに適用する。`tests/vector-field-map.test.js` は各場の値・移動・復元と達成を検査。実データや一般の積分精度は未評価。

依頼1164は [Cheng らの多変量可視化](https://www.cs.umd.edu/~varshney/papers/Cheng2018Winnow.pdf)を参考に、４台・４属性の架空データで平行座標の軸順と条件の絞り込みを操作する。`tests/parallel-coordinates.test.js` は８種類の条件集合と保存・達成を検査。線種・値の表を併記するが、実利用者によるアクセシビリティ評価は未実施。

依頼1170は [PROJ の球面メルカトル](https://proj.org/en/stable/operations/projections/merc.html)と [USGS の投影解説](https://www.usgs.gov/faqs/how-are-different-map-projections-used)を参考に、２緯度帯を同じ縮尺で比較する。`tests/map-projection.test.js` は既知座標、対称性、極の拒否、帯の高さ、保存・達成を検査。球面模型で実データ・楕円体・測地距離は未評価。

依頼1172は [Stanford の単語頻度と文章長](https://nlp.stanford.edu/IR-book/html/htmledition/maximum-tf-normalization-1.html)を参考に、依頼120の札から２つの固定単語列を作り、回数と総単語数に対する割合を棒・表で比較する。割合は総数で割る本教材の尺度で、リンク先の最大頻度正規化とは異なる。`tests/text-frequency-visual.test.js` は元データ、頻度・割合・順位、保存と達成を検査。実文章の分割・意味解析は未評価。

依頼1173は [Levoy の前からの合成式](https://graphics.stanford.edu/papers/volume-dissertation/levoy-dissertation-may89.pdf)を参考に、３つの固定サンプルを２通りの転送関数と２方向で合成する。`tests/volume-ray.test.js` は各条件の手計算値、途中の保存・達成を検査。実３次元データや間隔補正は扱わない。

依頼111の追加例は [Purdue University の近さと類似](https://www.psych.purdue.edu/~gfrancis/Experiments/VisLab/Gestalt/gestalt1.html)を参考に、４印の距離と形による２種類の群化を比較する。`tests/perceptual-grouping.test.js` は４配置の幾何と形、旧記録の復元を検査する。競合時の知覚を一意に断定せず、一般の群化・認知や実利用者による評価は扱わない。

依頼111の時系列表示は [IEEE VIS の時系列の点数削減に関する研究](https://ieeexplore.ieee.org/document/10360915/)を背景に、２種類の８点のデータで全点と１点おきを比べる独自の模型。`tests/visual-sampling.test.js` は表示点数、最大値と旧記録の復元を検査する。実際の速度・通信量や研究のアルゴリズム自体は評価しない。

依頼60の追加例は [可視化の比較研究における課題選択](https://ieeexplore.ieee.org/abstract/document/9307757)を参考に、収穫の差を読む２図の評価計画を選ぶ。`tests/visual-study-plan.test.js` は６項目の選択と旧記録の復元を検査する。固定の選択肢で、実際の募集・同意・調査や自由な計画立案は評価しない。

評価計画では [米国 HHS の説明と同意の解説](https://www.hhs.gov/ohrp/regulations-and-policy/guidance/faq/informed-consent/index.html)も参考に、目的・記録方法の説明、同意、途中でやめる選択と記録の保護を選ぶ。各国の法令や個別研究の要件を評価するものではない。

依頼1162の追加例は [UBC の科学可視化と情報可視化](https://www.cs.ubc.ca/~tmm/courses/533-09/slides/scivis-6up.pdf)を参考に、空間上の風向きの入替えと村名・値を保つ項目の並替えを図と表で比較する。`tests/visualization-contexts.test.js` は４条件、図の方向と値、旧記録の復元を検査する。両領域は重なり、科学データにも多次元・時系列、情報データにも位置属性がある。固定例は一般の分類や自由な説明を評価しない。

依頼1162の応用例は [UBC の科学データ可視化](https://www.cs.ubc.ca/~tmm/courses/533-09/slides/scivis-6up.pdf)と [NIH の CT 断面画像](https://www.nibib.nih.gov/science-education/science-topics/computed-tomography-ct)を参考に、５つの固定目的に表示方法を選ぶ。`tests/visualization-applications.test.js` は候補、５種類の模式図と旧記録の復元を検査する。用途に対する唯一の方法を主張せず、実データや医療診断は評価しない。

操作、検証、評価の範囲は[場所の測定と、品の集計を別の図で伝えた](workshop-show-a-spatial-measurement-and-a-category-count-in-different-views-audit.md)を参照。

操作、検証、評価の範囲は[水位の山を見逃さない図を選んだ](workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points-audit.md)を参照。

操作、検証、評価の範囲は[語の割合をそろえ、資料の形に合う形式を選んだ](workshop-compare-word-rates-and-select-formats-that-preserve-the-data-audit.md)を参照。

操作、検証、評価の範囲は[面積と角度を見分けて地図を選んだ](workshop-choose-a-map-projection-and-a-rate-that-matches-the-question-audit.md)を参照。

操作、検証、評価の範囲は[測定の間を補い、同じ値になる線と面を調べた](workshop-display-a-scalar-field-and-find-where-it-crosses-one-value-audit.md)を参照。

操作、検証、評価の範囲は[結晶の手前と奥を透かし、色の混ざり方を読んだ](workshop-combine-what-you-see-through-the-front-and-back-of-a-volume-audit.md)を参照。

操作、検証、評価の範囲は[風の向きをつないで流れを調べた](workshop-read-vector-fields-and-identify-visualization-applications-audit.md)を参照。

操作、検証、評価の範囲は[たくさんの特徴をまとめ、残す違いを選んだ](workshop-reduce-many-measurements-and-read-them-with-parallel-axes-audit.md)を参照。

操作、検証、評価の範囲は[眼に入る光と、色や明暗の見え方を調べた](workshop-follow-light-through-the-eye-and-compare-color-luminance-audit.md)を参照。

操作、検証、評価の範囲は[まとまりが分かり、色を読めなくても使える図にした](workshop-group-a-chart-without-making-color-the-only-way-to-read-it-audit.md)を参照。

操作、検証、評価の範囲は[数が正しく伝わる図を作り、読みやすさの試し方を決めた](workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers-audit.md)を参照。
