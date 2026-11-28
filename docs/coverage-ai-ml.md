# AI-ML：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.71–75。[既存の概要と各例の検証](ai-ml.md)・[追跡方法](coverage-status.md)を参照。「部分」は限定例の存在を示し、項目の完成ではない。「未照合」は未実装の証拠ではない。親と子を重複集計しない。原典の実装・自由記述を要求する成果は、ゲーム内操作で直接評価しない。

依頼1145は [Goodfellow らの GAN 論文](https://arxiv.org/abs/1406.2661)を参考に、本物の赤確率を 1/2、生成側の赤確率を 1/4・1/2・3/4 に限定する。各色の最適識別確率は本物の色の確率を本物と生成の色の確率の和で割る。生成側は識別器を固定した対数目的を３候補から最小にする。1/4 と 3/4 は交互に移り、1/2 では全候補が同値。`tests/adversarial-distribution.test.js` は識別器の目的、３候補の最善手、保存・達成を検査する。ニューラルネット、有限標本や一般の最適化の収束は評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 教師あり分類・回帰、強化学習、教師なしクラスタリング | 部分 | 依頼17で分類、依頼115で線形回帰、依頼379で報酬による更新、依頼380で k-means の固定例。各形式の一般的な設計は未対応 |
| 1a | CS Core | 教師あり学習 | 部分 | 17・115で教師ありの分類・回帰の固定例。一般の設計は未評価。 |
| 1a.i | CS Core | 分類 | 検証済み | 実測値を入力、種名をクラスとし、境界と最近傍で新しい記録を分類する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 1a.ii | CS Core | 回帰 | 検証済み | 明るさの目盛を数値で予測し、分類との違いと二つの回帰を試す。[検証記録](observatory-lamp-regression-audit.md) |
| 1b | CS Core | 強化学習 | 検証済み | 行動の後で報酬を得る方針の学習を他の形式と区別 |
| 1c | CS Core | 教師なし学習 | 部分 | 380で固定点を群に分ける。一般の教師なし学習は未評価。 |
| 1c.i | CS Core | クラスタリング | 検証済み | 種名を使わずに測定値で組を作り、目的に合う個数と後から照合した種名の違いを確かめる。[検証記録](observatory-cluster-map-audit.md) |
| 2 | CS Core | 学習方法の限界、誤りの原因 | 部分 | 依頼495で出所不明の学習札と入力変更、554で実測 Iris の未学習の種類と距離による保留を比較。他の手法と一般の限界は未対応 |
| 2a | CS Core | 万能の学習法がないことと表現設計の影響 | 検証済み | 同じ手本を保つ未観測の正解を全列挙し、一様なときの平均と偏りがあるときの差を比較する。[検証記録](observatory-feature-basis-audit.md) |
| 2b | CS Core | 誤りの原因と決定不能性 | 検証済み | 観測や分布による誤りと、任意入力の停止判定が不可能な場合を区別 |
| 3 | CS Core | 単純な統計的教師あり学習の仕組み | 部分 | 依頼115で直線候補、549・550で Iris の分類、701で２特徴の決定木を操作。一般の学習や既存実装の利用は未評価 |
| 3a | CS Core | 仕組みと既存実装の適切な利用 | 検証済み | 既存の境界と最近傍の実装を使い、訓練に使う値と検証・テストの役割を区別する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 4 | CS Core | 過学習とモデルの複雑さ | 部分 | 依頼70で訓練と未使用記録、702で決定木の枝刈りと検証を比較。一般的な複雑さの調整は未評価 |
| 4a | CS Core | 過小適合・過学習とバイアス・分散 | 検証済み | 訓練と別測定の誤差を比較し、繰り返した訓練の予測について平均のずれ・分散・雑音を区別する。[検証記録](observatory-learning-curves-audit.md) |
| 5 | CS Core | 前処理、欠損値、符号化、正規化、実データ | 部分 | 依頼376で手本の範囲による数値変換と平均補完、550で実測花弁データを訓練に基づいて標準化、553でテストを混ぜる影響を比較。621で色カテゴリの one-hot 表現と未知・欠損、622で表現の違いが最近傍に与える影響を比較。他の符号化や欠測処理は未対応 |
| 5a | CS Core | 前処理 | 部分 | 376・550で補完や変換。一般の前処理は未評価。 |
| 5a.i | CS Core | 前処理の選択の重要性と落とし穴 | 検証済み | 元の尺度と標準化で結果が変わる例、テストの数値から変換基準へ情報が混ざる例を試す。[検証記録](observatory-iris-fieldwork-audit.md) |
| 5b | CS Core | 欠損値の補完と欠損の印 | 部分 | 376で平均補完、699で補完後に欠損の印を付ける固定例。一般の欠測や学習は未評価。 |
| 5b.i | CS Core | 補完と欠損の印の影響 | 検証済み | 平均補完と欠損の別列を使い、欠損と正解の関係が変わる２例で成績を比べる。[検証記録](observatory-prepare-records-audit.md) |
| 5c | CS Core | カテゴリ変数と実数値の符号化 | 検証済み | 高さを連続値で変換し、色を one-hot の列に変え、未登録と空欄を分ける。[検証記録](observatory-prepare-records-audit.md) |
| 5d | CS Core | 正規化・標準化 | 検証済み | 訓練範囲を用いる最小最大変換と標準化を比較し、範囲外の入力を同じ基準で変換する。[検証記録](observatory-prepare-records-audit.md) |
| 5e | CS Core | 実データの重視 | 検証済み | 公開された実測アヤメ100件を、種ごとの件数を保って使用する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 6 | CS Core | 仮説空間と特徴表現 | 部分 | 依頼378で２つの二値特徴とその積による XOR 判定を比較。一般の仮説空間の設計や実データは未対応 |
| 6a | CS Core | 仮説空間と複雑さ | 検証済み | 定数・直線・１近傍が表せる範囲と、実測分類の２方式の訓練・検証曲線を比較する。[検証記録](observatory-learning-curves-audit.md) |
| 6b | CS Core | 二乗などの基底特徴の追加 | 検証済み | 元の値と二乗で分類の境目を比べ、二乗を線形予測の別の列として学習する。[検証記録](observatory-feature-basis-audit.md) |
| 6c | CS Core | 学習された特徴表現 | 検証済み | 手本で学習する前後の中間層を比べ、学習した二つの値を新しい特徴として使う。[検証記録](observatory-learned-features-audit.md) |
| 7 | CS Core | 訓練・検証・テストの分離、評価、欠点の理解 | 部分 | 依頼18・70で未使用記録との一致を比較、依頼377・549で検証による候補選択と別のテストを操作。549は公開済みの実測資料を規則的に分割し、独立な将来標本ではない。553で前処理にテストの情報が混ざる固定例を比較。一般の分割や偏りの分析は未対応 |
| 7a | CS Core | 訓練・検証・テストの分離 | 検証済み | 学習、方法選択、最終評価を別の記録に割り当てる。[検証記録](observatory-iris-fieldwork-audit.md) |
| 7b | CS Core | 分類の性能指標 | 検証済み | 正解率、誤り率、適合率、再現率を実測テストと単純な基準方式で比べる。[検証記録](observatory-iris-fieldwork-audit.md) [観測札の検証](endgame-confusion-cards-audit.md) |
| 7c | CS Core | 保留データによる性能推定 | 検証済み | 方法を固定してから取り置いた実測20件を開き、結果の範囲を説明する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 7d | CS Core | 検証集合によるパラメータ調整 | 検証済み | 標準化した最近傍で k=1・3・5・59 を検証用に適用し、件数を固定する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 7e | CS Core | 模型の仕組み・欠点・判断の影響 | 検証済み | 規則の枝と入力の情報損失、誤配送や共有の影響を判定 |
| 8 | CS Core | ニューラルネットワークと生成モデルの基礎 | 部分 | 375・552で推論と更新、457・459で語の候補と attention の固定模型。生成モデルの訓練や一般の学習は未評価。 |
| 8a | CS Core | ニューラルネットワークと訓練の直感 | 検証済み | 二枚の鏡で順伝播を追い、正解との損失から各段の係数を調整する。[検証記録](observatory-learned-features-audit.md) |
| 8b | CS Core | 生成ニューラルネットワークの導入 | 検証済み | 分類と語列の生成を区別し、続きの出力を反復で組む |
| 9 | CS Core | 機械学習の倫理、偏りと意図しない影響 | 部分 | 依頼118で２集団・２方式の固定された分類結果を比較。実データの偏りと一般の影響は未対応 |
| 9a | CS Core | 実データ・実事例の倫理 | 検証済み | UCI の実データの収集範囲を読み、利用における誤りの負担と訂正を判断 |
| 9b | CS Core | データ・アルゴリズム・評価の偏りと意図しない影響 | 検証済み | 収集、モデルの処理、評価表示と運用での誤りを個別に比較 |
| 10 | KA Core | 最適化、目的関数、勾配降下、正則化 | 部分 | 依頼115で有限候補の二乗誤差、116で勾配降下、435で正規事前分布と二乗の正則化を比較。一般の学習と正則化は未対応 |
| 10a | KA Core | 目的関数 | 検証済み | 残差の打ち消しを避ける二乗誤差と絶対誤差を比べ、目的が変わると良い予測も変わることを確かめる。[検証記録](observatory-lamp-regression-audit.md) |
| 10b | KA Core | 勾配降下 | 検証済み | 二つの係数を負の勾配の方向へ更新し、三つの学習率による損失の変化を比べる。[検証記録](observatory-lamp-regression-audit.md) |
| 10c | KA Core | 過学習を防ぐ正則化の数式 | 検証済み | 目的関数を誤差と罰則に分け、罰則なし・適度・過大で検証誤差を比較する。[検証記録](observatory-penalty-tuning-audit.md) |
| 11 | KA Core | モデルのアンサンブル | 部分 | 496・700で多数決と重み、942・943で抽出と逐次的な重み更新の固定例。一般のデータでの学習や評価は未対応。 |
| 11a | KA Core | 重み付き多数決 | 検証済み | 同じ判定に票を投じても、重みを変えると同数や逆転が起きる。誤りが重なる場合の限界も比べる。[検証記録](observatory-tree-votes-audit.md) |
| 12 | KA Core | 深層学習の構造と表現 | 部分 | 依頼375で２隠れ層の固定ネットワークを操作。表現学習や一般の深層学習は未対応 |
| 12a | KA Core | 深い順伝播ネットワークの直感 | 検証済み | 二つの入力から２中間層を順に通り、最終出力を計算する。[検証記録](observatory-learned-features-audit.md) |
| 12b | KA Core | 畳み込みネットワークの直感 | 検証済み | 局所特徴、重みの共有、広い特徴への組み合わせを直感で判断 |
| 12c | KA Core | 深層ネットワークで学習された特徴表現の可視化 | 検証済み | ２中間層の活性値を座標とし、訓練前後と段の違いを散布図と数値で確認する。[検証記録](observatory-learned-features-audit.md) |
| 12d | KA Core | 生成・再帰・Transformer 等の構造 | 検証済み | 再帰・Transformerの特徴と、生成を構造でなく用途として比較 |
| 13 | KA Core | 分類・回帰の指標、混同行列、交差検証 | 部分 | 依頼118で分類の４区分と３割合、551で実測資料の４分割交差検証と別のテストを操作。一般の指標や回帰の評価は未対応 |
| 13a | KA Core | 分類の誤り・適合率・再現率等 | 検証済み | 誤り率、適合率と再現率の分母を区別し、陽性予測がない場合の適合率を確認する。[検証記録](observatory-iris-fieldwork-audit.md) [観測札の検証](endgame-confusion-cards-audit.md) |
| 13b | KA Core | 回帰の性能指標 | 検証済み | MAE・MSE・RMSE の計算と単位を区別し、取り置いた記録の誤差も比較する。[検証記録](observatory-lamp-regression-audit.md) |
| 13c | KA Core | 混同行列 | 検証済み | 陽性の正解・誤りと陰性の正解・誤りの４区分を実測の例から数える。[検証記録](observatory-iris-fieldwork-audit.md) [観測札の検証](endgame-confusion-cards-audit.md) |
| 13d | KA Core | 交差検証 | 検証済み | 実測の４分割で毎回学習し直す。繰り返し測定の例で、札ごとと個体ごとの分割結果を比べる。[検証記録](observatory-model-search-audit.md) |
| 13d.i | KA Core | 交差検証によるパラメータ調整 | 検証済み | ２種類の尺度と５種類の近傍数で格子探索を行い、そのうち４候補を引くランダム探索と比較する。[検証記録](observatory-model-search-audit.md) |
| 14 | KA Core | 強化学習の手法 | 検証済み | 報酬による価値・方策の更新と明示的な模型による計画を比較 |
| 15 | KA Core | 複数分野への応用 | 部分 | 705で医療予測研究の集計、936で手書き数字分類の実データを扱う。実際の運用や他分野への一般化は未評価。 |
| 15a | KA Core | 医療・経済・視覚・言語・ロボット・ゲーム等の応用 | 検証済み | 伝言・時間の予測・視覚など複数分野で手法と評価を比較 |
| 16 | KA Core | 倫理、プライバシー、公平性、知財、説明可能性 | 部分 | 依頼118で２集団の割合と公平性、620で予測の理由と因果解釈の限界を固定例で扱う。他の項目や実例は未対応 |
| 16a | KA Core | 実データ・実事例 | 検証済み | 実データの対象と選び方、評価範囲を読む |
| 16b | KA Core | プライバシー | 検証済み | IDの置換と時刻履歴、少人数集計の情報開示を比較 |
| 16c | KA Core | 公平性 | 検証済み | 実研究の構成と評価区分を読み、集団別の誤り・利用機会とデータ最小化を判断 |
| 16d | KA Core | 知的財産 | 検証済み | 二つの実資料のライセンス条件を比較し、入力・重み・配布で別に確認 |
| 16e | KA Core | 説明可能性 | 検証済み | 説明の仮定、元の模型への忠実さ、人の訂正と理解を判定 |
| 17 | Non-core | 統計的学習とパラメータ推定 | 検証済み | ベルヌーイの尤度、正規平均と分散の最尤値、標本数と不確かさを判断 |
| 18 | Non-core | 教師あり学習の諸手法 | 部分 | 550で近傍分類、701・702で決定木、707〜709でロジスティック回帰、903・904で SVM、905で近傍回帰の固定例。ガウス過程や一般の手法・汎化は未評価。 |
| 18a | Non-core | 決定木 | 検証済み | 実測アヤメの分岐候補を重み付きジニ不純度で比較し、枝をたどって予測し、検証で枝刈りの強さを選ぶ。数値を予測する葉の平均も試す。[検証記録](observatory-decision-tree-audit.md) |
| 18b | Non-core | 最近傍分類と回帰 | 検証済み | 分類では近傍ラベル、回帰では近傍の数値の平均を用いる。複数件と同距離の例も試す。[検証記録](observatory-lamp-regression-audit.md) |
| 18c | Non-core | 単純なニューラルネットワークの学習 | 検証済み | ４手本、２隠れ層の損失と勾配を計算し、全段で１回更新した後の損失と訓練曲線を読む。[検証記録](observatory-learned-features-audit.md) |
| 18d | Non-core | 線形回帰 | 検証済み | 傾きと切片を最小二乗で求め、大きな値を含む場合の予測、勾配による調整、取り置いた例を比較する。[検証記録](observatory-lamp-regression-audit.md) |
| 18e | Non-core | ロジスティック回帰 | 検証済み | 点を確率に変え、対数損失と勾配で学習し、検証で選んだ設定を実測のテストに適用する。[検証記録](observatory-probability-ranking-audit.md) |
| 18f | Non-core | サポートベクターマシンとカーネル | 検証済み | 最大マージン、二次特徴の内積カーネル、ソフトマージンの費用を判定 |
| 18g | Non-core | ガウス過程 | 検証済み | 一観測の事後平均と分散、共分散が離れた位置に与える影響を計算 |
| 19 | Non-core | 過学習、次元、正則化 | 部分 | 70で過学習、906で標本数と次元、907で L1・L2 正則化を比較。一般の分布、回帰や汎化は未評価。 |
| 19a | Non-core | 次元の呪い | 検証済み | 区分数のべき乗と固定標本の疎さを比較し、特徴の扱いを選ぶ |
| 19b | Non-core | L1・L2 正則化の計算 | 検証済み | 直交した手本と連動する手本で係数を計算し、絶対値と二乗の違い、目盛による影響を確かめる。[検証記録](observatory-penalty-tuning-audit.md) |
| 20 | Non-core | 実験設計、分割、調整、評価 | 部分 | 依頼377で用意された２候補と３分割の固定例。一般の実験設計・調整は未対応 |
| 20a | Non-core | データ準備と表現 | 検証済み | 数値の尺度、補完と欠損の印、one-hot の表現を組み、同じ変換と評価を二つの方式に適用する。[検証記録](observatory-prepare-records-audit.md) |
| 20b | Non-core | 仮説空間 | 検証済み | 試せる二つの候補が同じ訓練例と異なる未観測予測を持つ点を判定 |
| 20c | Non-core | アルゴリズム・探索の偏り | 検証済み | 候補の順と停止で探索範囲が変わることを試験方法と結びつける |
| 20d | Non-core | 層化と訓練・検証・テストの分割 | 検証済み | ２種を各分割に同数ずつ割り付け、各分割に元の記録が重複しないことを確認する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 20e | Non-core | 交差検証によるパラメータ調整 | 検証済み | ２種類の尺度と５種類の近傍数で格子探索を行い、そのうち４候補を引くランダム探索と比較する。[検証記録](observatory-model-search-audit.md) |
| 20f | Non-core | 性能評価 | 部分 | 118・551で固定指標と検証。一般の評価は未評価。 |
| 20f.i | Non-core | 交差検証 | 検証済み | 実測の４分割で毎回学習し直す。繰り返し測定の例で、札ごとと個体ごとの分割結果を比べる。[検証記録](observatory-model-search-audit.md) |
| 20f.ii | Non-core | 誤り・適合率・再現率・混同行列 | 検証済み | 実測データの混同行列を各指標につなげ、全件を陰性とする方式との違いを確認する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 20f.iii | Non-core | ROC 曲線と AUC | 検証済み | 実測値でしきい値を動かし、二つの割合を描く。面積を計算し、同点と校正の違いを確認する。[検証記録](observatory-probability-ranking-audit.md) |
| 21 | Non-core | ベイズ学習 | 部分 | 依頼497で二種類のベータ事前分布と８回までの二値観測を比較。一般のモデルや導出は未対応 |
| 21a | Non-core | ナイーブベイズと線形模型の関係 | 検証済み | 条件付き独立から尤度比を掛け、対数の加算の形と比較 |
| 21b | Non-core | ベイズネットワーク | 検証済み | 共通の条件を持つ二観測を因数分解し、事後確率を計算 |
| 21c | Non-core | 事前・事後 | 検証済み | 二種類の事前で同じ観測の事後確率を計算 |
| 21d | Non-core | 生成モデル | 検証済み | クラスと特徴の同時分布から生成する順と分類を比較 |
| 22 | Non-core | 深層学習の各手法 | 部分 | 依頼661で１次元の共有重み・ReLU・最大プーリングを操作。重みの学習や他の手法は未対応 |
| 22a | Non-core | 深い順伝播ネットワーク | 検証済み | 非線形の２中間層、シグモイド出力、逆伝播と全15係数の同時更新を操作する。[検証記録](observatory-learned-features-audit.md) |
| 22b | Non-core | ニューラル接線カーネルと訓練の理解 | 検証済み | 勾配内積と固定接線での一歩、有限モデルでのずれを計算 |
| 22c | Non-core | 畳み込みネットワーク | 検証済み | ３×３の画像と窓の積の和とプーリングの情報損失を判定 |
| 22d | Non-core | オートエンコーダ | 検証済み | 符号化・ボトルネック・復号・二乗再構成誤差を計算して用途の限界を判断 |
| 22e | Non-core | 再帰ネットワーク | 検証済み | 固定の再帰更新から順序で変わる状態を計算 |
| 22f | Non-core | 表現と知識転移 | 検証済み | 学習した中間層を固定し、同じ手本と未使用の８件で二つの分類に使い、正解数を比べる。[検証記録](observatory-learned-features-audit.md) |
| 22g | Non-core | 敵対的訓練と GAN | 検証済み | 生成・識別の対立する目標と多様性、難しいが意味を保つ例での防御的評価を判断 |
| 22h | Non-core | アテンション | 検証済み | 因果マスクと正規化で二つの位置の値を計算 |
| 23 | Non-core | 表現 | 部分 | 378で手作りの積特徴、897で主成分から得た特徴を比較。一般の設計や深層ネットワークの表現は未評価。 |
| 23a | Non-core | 手作りの表現 | 検証済み | 面積・幅・高さ・位置を比較し、目的に合わせて同じ模様を見分けるための特徴を選ぶ。[検証記録](observatory-feature-basis-audit.md) |
| 23b | Non-core | 基底展開 | 検証済み | 二乗や積を追加した基底で係数を学び、曲がり方、組み合わせ効果、別の手本での誤差を比較する。[検証記録](observatory-feature-basis-audit.md) |
| 23c | Non-core | 学習された表現 | 検証済み | 学習で獲得した二つの活性値を図にし、入力値と中間層を別の分類に使う。[検証記録](observatory-learned-features-audit.md) |
| 24 | Non-core | 教師なし学習とクラスタリング | 部分 | 依頼380で１次元・２群の k-means、937で固定分散の２成分ガウス混合と EM を操作。一般の手法や評価は未対応 |
| 24a | Non-core | k-means | 検証済み | ２次元で割り当てと中心の平均への更新を行い、局所解、初期値、尺度、組の数、シルエットを比較する。[検証記録](observatory-cluster-map-audit.md) |
| 24b | Non-core | ガウス混合モデル | 検証済み | 分散・混合比の異なる二つの正規分布を重ね、取り置いた観測で所属確率と固定の組を比較する。[検証記録](observatory-soft-clusters-audit.md) |
| 24c | Non-core | 期待値最大化法 | 検証済み | E と M で所属の見込み、平均、分散、混合比を反復計算し、対数尤度・初期値の違いを比べる。[検証記録](observatory-soft-clusters-audit.md) |
| 24d | Non-core | 自己組織化写像 | 検証済み | 実測の測定値で２次元格子を学習し、地図上の距離による更新、学習率と更新範囲の縮小、未使用の花での二つの誤差を比べる。[検証記録](observatory-som-grid-audit.md) |
| 25 | Non-core | グラフ解析 | 検証済み | PageRank のテレポートを含む一回の重みの移動を計算 |
| 26 | Non-core | 半教師あり学習 | 検証済み | 既知ラベルを重み付きの関係から広げ、孤立した点と試験の扱いを判定 |
| 27 | Non-core | グラフィカルモデル | 検証済み | 有向の条件付き確率の積と無向の隣接因子、分離を比較 |
| 28 | Non-core | アンサンブル | 部分 | 依頼496で多数決、942で復元抽出と特徴候補、943で逐次的なブースティングの固定例。一般的な設計は未対応 |
| 28a | Non-core | 重み付き多数決 | 検証済み | 同じ判定に票を投じても、重みを変えると同数や逆転が起きる。誤りが重なる場合の限界も比べる。[検証記録](observatory-tree-votes-audit.md) |
| 28b | Non-core | ブースティング・バギング | 検証済み | 記録を木ごとに復元抽出する方法と、誤りに合わせて手本の重みを更新する逐次学習を実測値で比べる。[検証記録](observatory-tree-votes-audit.md) |
| 28c | Non-core | ランダムフォレスト | 検証済み | 各節の特徴候補を抽出し直した９本の木を作る。未抽出の札での評価を、取り置いたテストの評価と区別する。[検証記録](observatory-tree-votes-audit.md) |
| 28d | Non-core | ゲート付きアンサンブル | 検証済み | 固定平均と入力依存の重み付き合成を計算し、ゲートの誤判断を診断 |
| 29 | Non-core | 学習理論と汎化 | 部分 | 1025で VC 次元、1026で有限の固定候補と無誤差の手本に関する上限を比較。一般の学習理論は未評価。 |
| 29a | Non-core | 学習理論の概要 | 検証済み | 複雑さ、データ、訓練・試験と一般化の前提を比較 |
| 29b | Non-core | VC 次元 | 検証済み | 全ラベル付けを表せる点集合の最大で片側閾値と区間を判定 |
| 29c | Non-core | 汎化境界 | 検証済み | 有限仮説での一様な上限と標本数、分布条件を数値で判断 |
| 30 | Non-core | 強化学習 | 部分 | 依頼379で学習率１・割引率0.5の固定例。一般の収束や手法は未対応 |
| 30a | Non-core | 探索と活用のトレードオフ | 検証済み | 一様探索を含む ε 貪欲の三候補の確率を計算 |
| 30b | Non-core | マルコフ決定過程 | 検証済み | 状態に開閉を含め、状態・行動・遷移・報酬を判定 |
| 30c | Non-core | 価値反復と方策反復 | 検証済み | 固定したMDPで２回の価値反復と、固定方策の評価・改善を計算 |
| 30d | Non-core | 方策勾配法 | 検証済み | 二行動の確率と期待報酬から方策の上り方向と経験による推定を判断 |
| 30e | Non-core | 深層強化学習 | 検証済み | 多次元状態に対する価値・方策の近似を区別し、別条件の評価を選ぶ |
| 30f | Non-core | 実演からの学習と逆強化学習 | 検証済み | 状態と行動の模倣、目的の逆推定、複数の費用で同じ実演を説明する曖昧さを判定 |
| 31 | Non-core | 説明可能・解釈可能な学習 | 部分 | 依頼620で境界と最近傍の理由、および単一特徴を変えた予測を比較。一般の説明手法や実利用は未対応 |
| 31a | Non-core | LIME・Shapley 値等の特徴の重要度 | 検証済み | 二特徴の Shapley 値を計算し、LIME 型の局所近似と比較 |
| 31b | Non-core | 解釈可能な模型と表現 | 検証済み | 読み取れる木の経路と、表現の情報保存・損失を比較 |
| 32 | Non-core | 推薦システム | 検証済み | 人気順と作品間の協調フィルタリング、時系列試験、履歴のない場合を評価する |
| 33 | Non-core | 機械学習のハードウェア | 部分 | 1083・1085で並列加算と読取り、875で積和器への入力を操作。実機の学習や性能は未評価。 |
| 33a | Non-core | GPU・TPU | 検証済み | 並列実行と行列積の専用化を比較し、バッチ・データ移動込みの時間を計算 |
| 34 | Non-core | 各分野への応用 | 部分 | 705で医療予測研究、936で手書き数字の分類を扱う。各分野の一般的な適用や実運用は未評価。 |
| 34a | Non-core | 医療・健康 | 検証済み | 実支援選定の予測目的と、見逃し・集団別評価を使う範囲を選ぶ |
| 34b | Non-core | 経済 | 検証済み | 一世帯の実測値を使う消費予測から数値誤差と調達費用への影響を区別 |
| 34c | Non-core | 教育 | 検証済み | ACT Programming Tutor の知識追跡を背景に、応答と潜在技能を区別してベイズ更新 |
| 34d | Non-core | 視覚 | 検証済み | UCI手書き資料の実例から、画素・ラベル・他の書き手での評価を選ぶ |
| 34e | Non-core | 自然言語 | 検証済み | 実UDの品詞付けの入力・注釈・別資料の評価を選ぶ |
| 34f | Non-core | ロボット | 検証済み | 実AI4MARSの地形認識を用い、分類と動作を区別する |
| 34g | Non-core | ゲーム | 検証済み | AlphaZeroの自己対戦、方策・価値と探索、別条件での評価を区別 |
| 34h | Non-core | データマイニング | 検証済み | 公開取引から支持度・信頼度・liftを読み、時期と件数を比較 |
| 35 | Non-core | 機械学習の倫理 | 部分 | 118・196・620の固定模型。実際の応用に関する総合分析は未評価。 |
| 35a | Non-core | 実データ・実事例 | 検証済み | 公開資料で学習時と報告時に必要な記録を具体的に判断 |
| 35b | Non-core | 偏り・プライバシー・公平性 | 検証済み | 前処理、モデルの評価、少人数の開示、用途の選択をつなげて比較 |
| 35c | Non-core | 信頼・説明可能性 | 検証済み | 説明目的と忠実さ、根拠の限界、信頼のための実際の検証を区別 |

2026-11-03 の照合では、原典 pp.71–74 の該当項目と `src/health-proxy-study.js`・`src/digit-lab.js`・`src/pca-transfer.js`・`src/iris-curve.js`、各個別テストを確認した。705は公表研究の表の比較であり予測器の開発ではない。936は前処理済み数字の一部を使う分類例であり独立した将来データでの実用性能を示さない。897の主成分分析と618の境界・最近傍による学習曲線を、深層ネットワークや既存可視化ツールの使用と混同しない。

依頼1020は入力２値の排他的論理和を４手本で学ぶ、２隠れ層・各２ユニットの固定模型。隠れ層には tanh、出力にはシグモイドを使い、平均交差エントロピーの全件勾配で学習率１の同時更新を行う。０・100・1000・2000回の値を同じ初期値から再計算し、各層の２出力を固定尺度の座標に表示する。入力１・２を各０・0.25・0.5・0.75・１に選び、中間値の出力と層の位置を観察できる。中間値の正解は与えておらず、[汎化](https://developers.google.com/machine-learning/crash-course/overfitting/generalization)の性能測定ではない。各層の役割と逆伝播は [Google の隠れ層](https://developers.google.com/machine-learning/crash-course/neural-networks/nodes-hidden-layers)・[逆伝播](https://developers.google.com/machine-learning/crash-course/neural-networks/backpropagation)を参照。`tests/deep-features.test.js` で15パラメータの勾配を中心差分と照合し、最終的な４手本の判別、25点のうち４隅と手本の一致、旧保存データと達成条件を検査する。この固定模型の図は各ユニットの値であり、一般の特徴の意味、実データや未知の入力での性能を示さない。

依頼1025は [CMU の学習理論講義](https://www.cs.cmu.edu/~10315-s20/lectures/10315_Sp20_Lecture_26_Learning_Theory.pdf)を参考に、異なる実数点の左からの順序だけを使う片側境界と１区間を比較する。片側境界は任意の１点をシャッターできるが２点の 10 を作れず、区間は任意の２点をシャッターできるが３点の 101 を作れない。`tests/vc-lanterns.test.js` で有限の境界を列挙し、２点の全分類、３点で可能な７分類と不可能な101、復元・達成を検査する。これは２種類の集合に限り、一般の学習理論、未知データの精度、自由な証明は評価しない。

依頼1026は [Illinois の有限仮説の講義](https://courses.grainger.illinois.edu/cs574/fa2025/notes/lec24-ai-converted.pdf)を参考に、手本より前に固定された有限個の候補と独立同分布の手本を仮定し、真の誤分類率が0.25を超える候補が手本上で無誤差となるものとして存在する確率を min(1, 候補数×0.75の手本数乗) で上から抑える。４・16候補と10・20・40手本の６条件を比較し、16候補・20手本の上限は約5.0739％。`tests/finite-generalization.test.js` は有理数の独立計算、５％判定、保存と達成を検査する。上限は抽出前の事象に関するもので、観測後の個々の候補の正しさの確率ではない。無限の仮説集合、標本に誤りがある候補、一般の非独立標本や実データの誤分類率は扱わない。

同じ依頼の補足では、４種類の等確率の札のうち１種類を誤る固定候補について、２枚を独立に引く場合と、１枚を引いて同じ札を繰り返す場合を全列挙する。各手本の誤りの確率はどちらも1/4だが、両方で誤りを見落とす確率は9/16と3/4で異なる。上の独立性の仮定がなぜ必要かを示す例であり、一般の依存構造を網羅しない。`tests/finite-generalization.test.js` で両方式の周辺確率と組合せ、旧記録の復元を確認した。

依頼1027は２種類の水晶と２つの二値特徴について、各特徴の１の条件付き確率を赤3/4・青1/4、特徴同士は種類を条件に独立とする固定模型。赤の事前確率1/2・1/4で４入力を比較し、事後確率と対数オッズを示す。対数オッズはそれぞれ `(2x + 2y − 2) ln 3`、`(2x + 2y − 3) ln 3`。[Washington のナイーブベイズとロジスティック回帰](https://courses.cs.washington.edu/courses/cse446/16sp/logistic_regression_1.pdf)、[Stanford の線形対数オッズ](https://web.stanford.edu/class/stats202/notes/Classification/Logistic-regression.html)を参照。`tests/naive-linear.test.js` は８条件の独立な分数値と両形式の一致、保存・達成を検査。別途学習したロジスティック回帰が同じ係数になること、条件付き独立、実データの精度や確率の校正は保証しない。

依頼1028は [Washington の条件付き独立が崩れる二値分類の例](https://courses.cs.washington.edu/courses/cse446/16sp/logistic_regression_1.pdf)を参考に、４入力が等確率で XOR により赤・青が決まる固定分布を比較する。２特徴は周辺分布では独立だが、種類を条件とすると独立でない。各条件付き周辺確率を掛けるナイーブベイズは全入力で1/2、固定スコア `−1+2x+2y` は４例中３例、積を加えた `−1+2x+2y−4xy` は４例を分類する。確率はスコアのシグモイド値であり、真の条件付き確率との一致は仮定しない。`tests/dependent-signs.test.js` で条件付き依存、12出力、保存と達成を検査する。係数の学習、一般のナイーブベイズの性能、実データや未知データの精度は評価しない。

依頼1029は [Stanford CS231n の固定特徴による転移](https://cs231n.github.io/transfer-learning/)を参考に、1020と同じ初期状態・XOR で2000回更新後の２層目を特徴抽出器として固定し、元の２入力とも比較する。下流の記憶札は 00・10、評価札は 01・11 で、距離の２乗による１近傍を XOR と横の値の２目的で適用。２評価札の一致数は元入力で XOR 0・横 2、未訓練の鏡で XOR 1・横 1、訓練後の鏡で XOR 1・横 1。`tests/feature-transfer.test.js` は12条件の距離・最近傍、保存と達成を検査する。評価札の入力と XOR の答えは鏡の事前訓練にも含まれ、独立な未知標本での性能を示さない。微調整や実データでの転移は未評価。

## 例示学習成果

原典はこの単位の各成果に個別の Core 区分を付けていない。

| 番号 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|
| 1 | 学習の３形式を区別し適切なものを選ぶ | ゲーム内の代替評価を検証済み | 正解・報酬・無ラベルの三事例に手法を割り当てる |
| 2 | AI・機械学習・深層学習を区別 | ゲーム内の代替評価を検証済み | 探索・決定木・多層ニューラルネットを階層に割り当てる |
| 3 | 入力特徴と出力を特定し、分類問題として定式化 | ゲーム内の代替評価を検証済み | 花弁の長さ・幅を入力、アヤメの種を出力にする。[検証記録](observatory-iris-fieldwork-audit.md) |
| 4 | 複数の学習手法を適用して精度を測る | ゲーム内の代替評価を検証済み | 測定値の境界と最近傍を実測の同じ検証用データで動かし、正解率を比べる。[検証記録](observatory-iris-fieldwork-audit.md) |
| 5 | 過学習を識別し、対処を説明 | ゲーム内の代替評価を検証済み | 別の記録での誤差、学習曲線、訓練との違いを読み、対処を選ぶ。自由な説明は評価外。[検証記録](observatory-learning-curves-audit.md) |
| 6 | 学習と最適化・探索の関係を説明 | ゲーム内の代替評価を検証済み | 直線の係数を損失から調整し、学習率による更新結果を比べる。任意の最適化手法の自由な説明は評価外。[検証記録](observatory-lamp-regression-audit.md) |
| 7 | 学習アルゴリズムと最適化を実装して予測 | ゲーム内の代替評価を検証済み | 札でロジスティック回帰の更新を組み、学習と検証で予測器を選んで未使用の観測に適用する。ソースコードの自由記述は評価外。[検証記録](observatory-probability-ranking-audit.md) |
| 8 | ニューラルネットワークの訓練と表現を説明 | ゲーム内の代替評価を検証済み | 順伝播、損失、連鎖律を使った更新と、学習後の表現の変化について正しい記述を選ぶ。自由記述は評価外。[検証記録](observatory-learned-features-audit.md) |
| 9 | 訓練・テストの違いと評価上の誤りを説明 | ゲーム内の代替評価を検証済み | 訓練の成績とテストの成績、変換基準への情報漏洩、テストを使った方法の再選択を区別する。[検証記録](observatory-iris-fieldwork-audit.md) |
| 10 | 前処理と評価を実装し、手法を比較 | ゲーム内の代替評価を検証済み | 前処理と評価の手順を札で組み、二つの方式を同じテストで比較する。自由な実装は評価外。[検証記録](observatory-prepare-records-audit.md) |
| 11 | ニューラルネットワークの学習曲線と特徴を既存ツールで可視化 | ゲーム内の代替評価を検証済み | ゲーム内で学習曲線と活性値の散布図を作り、軸と変化を読む。TensorBoard の設定や操作は評価外。[検証記録](observatory-learned-features-audit.md) |
| 12 | 複数の手法の長所と適用例を比較 | ゲーム内の代替評価を検証済み | 決定木・ロジスティック回帰・ナイーブベイズ・ベイズネット・ニューラルネットの長所・仮定を例に割当てる |
| 13 | 実データで学習システムを評価 | ゲーム内の代替評価を検証済み | 実測アヤメから分類方法を選び、取り置いた記録の成績を数える。[検証記録](observatory-iris-fieldwork-audit.md) |
| 14 | 学習理論の成果と限界を説明 | ゲーム内の代替評価を検証済み | VC次元・有限集合の境界が与える保証と、分布変化・深い網で残る課題を区別 |
| 15 | 過学習の検出と管理を説明 | ゲーム内の代替評価を検証済み | 訓練と検証の誤差から単純化、複雑さの制限、手本の追加、特徴の見直しを選択する。自由な説明は評価外。[検証記録](observatory-learning-curves-audit.md) |
| 16 | 仮説空間、訓練集合、精度の関係を説明 | ゲーム内の代替評価を検証済み | 形の自由度や手本の数・選び方を変え、訓練と検証の成績の違いを比較する。自由な説明は評価外。[検証記録](observatory-learning-curves-audit.md) |
| 17 | 実際の応用でデータ等の倫理上の問題を説明 | ゲーム内の代替評価を検証済み | 実研究を基にデータ、前処理、モデル、結果の見せ方の倫理を固定選択で分析 |

依頼937は [CMU のガウス混合と EM の演習](https://www.cs.cmu.edu/~10315-s20/recitation/rec12_sol.pdf)を参考に、１次元・２成分・分散１の固定模型で所属確率と重み付き平均を更新する。分散は学習せず、一般の収束・成分数選択・実測データは未評価。

依頼938は [UC Berkeley の価値反復](https://inst.eecs.berkeley.edu/~cs188/textbook/mdp/value-iteration.html)と[方策反復](https://inst.eecs.berkeley.edu/~cs188/textbook/mdp/policies-iteration.html)を参考に、決定的な２状態・割引率0.5の模型で両手法を比較する。一般の確率遷移や収束証明、自由なプログラム実装は評価しない。

依頼939は [UC Berkeley の価値反復](https://inst.eecs.berkeley.edu/~cs188/textbook/mdp/value-iteration.html)を参考に、失敗すると元の状態へ戻る２状態の遷移確率と割引報酬を扱う。更新幅0.01以下で停止する近似例であり、一般の収束や未知の遷移確率の学習は評価しない。

依頼940は [Mississippi State University の機械学習講義](https://skim.math.msstate.edu/LectureNotes/Machine_Learning_Lecture.pdf)の自己組織化写像を参考に、２次元の固定入力と１次元の４ノードを更新する模型。入力は架空で、一般の高次元データ、広い格子や収束・位相保存の保証は未評価。

依頼941は [OpenAI Spinning Up の方策勾配と基準値](https://spinningup.openai.com/en/latest/spinningup/rl_intro3.html)を参考に、１状態・２行動・固定報酬で方策の確率を標本勾配から更新する。抽選値は比較用の固定列であり、一般の軌跡、学習の収束、実装能力は評価しない。

依頼942は [scikit-learn のアンサンブル](https://scikit-learn.org/stable/modules/ensemble.html)と [OOB の説明](https://scikit-learn.org/stable/auto_examples/ensemble/plot_ensemble_oob.html)を参考に、固定された復元抽出例・特徴候補・３本の深さ１の木を比較する。ブースティング、無作為な多数の木、実用性能は評価しない。

依頼943は [Schapire の AdaBoost 解説](https://www.schapire.net/papers/explaining-adaboost.pdf)を参考に、依頼942と同じ４札で３個の候補から重み付き誤りが最小のものを選び、札と投票の重みを更新する。固定候補と訓練データのみであり、一般の弱学習器や実用性能は評価しない。

依頼1070は [scikit-learn の多項式特徴](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PolynomialFeatures.html)を参考に、架空の４札の値 −2・−1・1・2 と外側が赤という分類を用い、元の値と二乗の値に対する１境界を比較する。指定した元の値の全５境界・両向きでは最大３/４、二乗の境界2.5では４/４。別の値と、同じ値でも正解が逆になる条件を試すが、すべて閲覧可能な固定例で、未知データの独立評価や学習は行わない。`tests/square-features.test.js` は全条件の予測・一致数と保存を検査する。

依頼1159は [Rasmussen と Williams の第２章](https://gaussianprocess.org/gpml/chapters/RW2.pdf)を参考に、事前平均０・RBF カーネル・独立正規観測誤差の分散0.1で、最大３点の条件付き平均と潜在関数の分散を求める。グラフの帯は各位置の平均±２標準偏差で同時帯ではない。`tests/gaussian-process.test.js` は１点の閉形式と２点の独立した逆行列、点順・分散・復元・達成を検査する。架空の値と固定ハイパーパラメーターで、実データの精度やモデルの適切さは未評価。

依頼1160は [Jacobs らの mixtures of local experts](https://www.cs.toronto.edu/~fritz/absps/jjnh91.pdf) を参考に、２専門家の固定予測を入力ごとの割合で平均し、既知の３記録に対する平均絶対誤差を比較する。配分は手動で、ゲートも専門家も学習しない。未知の例の性能を示さない。`tests/gated-experts.test.js` は27配分、平均、保存・達成を検査する。

依頼1187は [Ng と Russell の逆強化学習](https://ai.stanford.edu/~ang/papers/icml00-irl.pdf)を参考に、既知の遷移・割引率と最適な専門家を仮定して２場面の実演と整合する有限個の報酬候補を絞る。２段階の固定模型で、同点と報酬の非一意性を扱う。一般の模倣学習、未知の遷移、ノイズや報酬推定アルゴリズムの実装は扱わない。`tests/inverse-reward-trails.test.js` は候補と選択集合を検査する。

依頼1188は [Mnih らの DQN](https://deepmind-media.storage.googleapis.com/dqn/DQNNaturePaper.pdf) を参考に、２場所・２行動で２中間層の価値ネットワークと経験の再利用、目標ネットワークの固定・同期を操作する。２中間層は固定し出力の重みだけを半二乗誤差の勾配で更新する。終端では将来価値を加えない。経験は固定順で無作為抽出や探索、実用性能や収束は評価しない。`tests/deep-q-workshop.test.js` は目標、勾配更新、同期、共有の影響と保存を検証する。

依頼1262は [Baxter の帰納的バイアスの研究](https://www.cs.cmu.edu/afs/cs/project/jair/pub/volume12/baxter00a.pdf)を参考に、架空の二つの世界、３つの有限候補と最初に一致した候補で止める探索を比較する。手本２件では順序が選択を変え、追加の手本で候補を区別し、候補制限によって一致する方法がなくなる場合を扱う。`tests/learning-search-bias.test.js` は候補の不一致・選択・予測と復元を検査する。公開された固定例であり、未知の将来分布、一般の学習アルゴリズムや社会的公平性を評価しない。

依頼1263は [Jacot らのニューラル接線カーネル](https://proceedings.neurips.cc/paper/2018/file/5a4be1fa34e62bb8a6ec6b91d2462f5a-Paper.pdf)と [Lee らの線形化の比較](https://proceedings.neurips.cc/paper_files/paper/2019/file/0d1a9651497a38d8b1c3871c84528bd4-Paper.pdf)を参考に、２重みの合成・手本１件・半二乗誤差の有限模型と、初期の傾きを固定した線形近似を２更新幅で比較する。`tests/tangent-learning.test.js` は手計算した更新値、接線、復元と達成条件を検査する。無限幅極限の成立、一般のネットワーク、データ、訓練や定理の証明は評価しない。

依頼1264は [scikit-learn の需要の時系列予測と評価](https://scikit-learn.org/stable/auto_examples/applications/plot_time_series_lagged_features.html)を参考に、架空の過去５日から一定の仕入れ数を選び、不足と余りの非対称な費用および後の３日を比較する。`tests/demand-learning.test.js` は全候補の費用、選択条件、保留記録の利用と復元を検査する。固定候補と架空データであり、後の記録を２条件で再利用する。実市場、実際の売切れによる需要の欠測、利益、価格設定や独立な将来評価は扱わない。

AI-ML 34g は依頼1188の実装と `tests/deep-q-workshop.test.js` を照合し、宝の獲得を報酬とする２状態の模型として部分対応にした。34h は依頼968・969と `tests/association-ledger.test.js`・`tests/apriori-ledger.test.js` の固定帳簿を照合したもので、一般の実データ分析を示さない。

依頼1265は [障害物回避と学習の研究](https://papers.neurips.cc/paper_files/paper/1991/hash/9431c87f273e507e6040fcb07dcb4509-Abstract.html)を参考に、２値の架空の距離と４つの手本でパーセプトロンの基準値と重みを更新し、３場面・２方式を１歩ずつ比較する。この教材は教師あり学習であり、参照研究の強化学習を再現しない。`tests/learned-robot.test.js` は各更新と読み取り誤り、達成・復元を検査する。実機、実センサー、動的環境、制動や安全性は評価しない。

依頼1266は [Corbett と Anderson の Knowledge Tracing](https://escholarship.org/uc/item/0873k1nz)を参考に、架空の２種類の初期確率と正誤から、一技能・固定パラメーターの事後確率と練習後の状態遷移を別に計算する。`tests/knowledge-tracing.test.js` は手計算した事後確率、遷移と記録・復元を検査する。学習者を二値に分類する保証ではなく、実際の人の評価・教育効果・モデルの妥当性は扱わない。

依頼1267は [Creative Commons の AI 学習と利用条件](https://creativecommons.org/using-cc-licensed-works-for-ai-training-2/)および[米国著作権局の AI と著作権](https://www.copyright.gov/ai/)を参考に、４つの架空の資料について出所・明示された条件・生成物の確認を分けて操作し、確認した資料の準備と次の行動を並べて比較する。`tests/training-rights.test.js` は記録の確認、準備の選択、比較と復元を検査する。実際の著作権、例外、契約、法域ごとの解釈や生成物の適法性は判定しない。

依頼1268は [Carnegie Mellon の有限仮説の学習理論](https://www.cs.cmu.edu/~ninamf/ML10/lect0126.pdf)を参考に、誤りが４種類中１種類にある固定鑑定法について、独立な抽出と同一標本の繰り返しを２・３個で比較する。`tests/sample-dependence.test.js` は全順序列を列挙し、見落とし確率・途中記録を検査する。有限の一様模型であり、複数候補の選択や一般の汎化境界の証明、実データは扱わない。

操作、検証、評価の範囲は[三つの学び方と、作る仕掛けの違いを見分けた](workshop-choose-the-learning-style-and-tell-ai-from-deep-learning-audit.md)を参照。

操作、検証、評価の範囲は[手本に合う規則と、予測が難しい理由を見分けた](workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed-audit.md)を参照。

操作、検証、評価の範囲は[判断に使った規則と、落とした情報を見つけた](workshop-trace-a-readable-model-and-find-what-it-cannot-see-audit.md)を参照。

操作、検証、評価の範囲は[実際の資料で、誤りが生まれた段階と影響を調べた](workshop-check-real-handwriting-data-for-bias-at-each-decision-stage-audit.md)を参照。

操作、検証、評価の範囲は[同じ小窓を使い、絵の線と形の特徴を見つけた](workshop-read-a-convolution-filter-and-reuse-it-across-an-image-audit.md)を参照。

操作、検証、評価の範囲は[順に覚える方法と、離れた札を見る方法を比べた](workshop-compare-recurrent-memory-causal-attention-and-generative-output-audit.md)を参照。

操作、検証、評価の範囲は[学習のはじめの反応から、その先を近似した](workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path-audit.md)を参照。

操作、検証、評価の範囲は[像を小さくまとめ、作り直したときに残る形を見た](workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct-audit.md)を参照。

操作、検証、評価の範囲は[模様を作る役と見分ける役の学び方を比べた](workshop-train-a-shape-generator-and-check-its-variety-audit.md)を参照。

操作、検証、評価の範囲は[良い選択を使いながら、新しい選択も試した](workshop-balance-exploration-and-exploitation-and-model-a-gate-state-audit.md)を参照。

操作、検証、評価の範囲は[先の報酬から価値と運び方を選び直した](workshop-update-values-and-improve-a-policy-on-the-same-two-state-map-audit.md)を参照。

操作、検証、評価の範囲は[報酬が増える方向へ、選ぶ確率を調整した](workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states-audit.md)を参照。

操作、検証、評価の範囲は[実演をまね、同じ動きに二つの理由があると確かめた](workshop-copy-a-demonstration-and-test-two-possible-reward-explanations-audit.md)を参照。

操作、検証、評価の範囲は[五つの学習手法を、使う仕事の違いから比べた](workshop-match-learning-methods-to-the-kind-of-evidence-and-task-audit.md)を参照。

操作、検証、評価の範囲は[医療支援と費用の見積もりに合う学習の使い方を比べた](workshop-choose-evaluation-for-support-allocation-and-cost-forecasting-audit.md)を参照。

操作、検証、評価の範囲は[一回の正解から練習を考え、視覚の判断と比べた](workshop-compare-educational-knowledge-tracing-with-real-visual-classification-audit.md)を参照。

操作、検証、評価の範囲は[言葉と地面を学び、予測をどう使うか決めた](workshop-learn-from-language-tags-and-marked-rover-terrain-with-care-audit.md)を参照。

操作、検証、評価の範囲は[自己対戦で学ぶ方法と、取引のパターンを調べる方法を比べた](workshop-learn-from-self-play-and-measure-a-retail-association-audit.md)を参照。

操作、検証、評価の範囲は[推薦の実資料で、使う記録と公開する範囲を考えた](workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind-audit.md)を参照。

操作、検証、評価の範囲は[公平な評価と、記録を守る報告の両方を考えた](workshop-explain-fairness-and-privacy-from-sampling-through-reporting-audit.md)を参照。

操作、検証、評価の範囲は[学習用の資料、重み、配るものの条件を確かめた](workshop-check-data-and-model-license-conditions-before-using-or-sharing-them-audit.md)を参照。

操作、検証、評価の範囲は[二つの特徴の寄与と、近くでだけ成り立つ説明を調べた](workshop-compare-shapley-contributions-with-a-local-model-explanation-audit.md)を参照。

操作、検証、評価の範囲は[観測した記録に最も合う確率の値を選んだ](workshop-choose-parameters-that-make-the-observed-records-most-likely-audit.md)を参照。

操作、検証、評価の範囲は[境目を広く取り、特徴を変えて札を分けた](workshop-use-a-wider-margin-and-separate-cards-with-a-kernel-audit.md)を参照。

操作、検証、評価の範囲は[近い測定から予測の値と不確かさを求めた](workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data-audit.md)を参照。

操作、検証、評価の範囲は[二つの印から係の見込みを更新し、模型の得点を読んだ](workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class-audit.md)を参照。

操作、検証、評価の範囲は[観測を結ぶ見えない条件を図から推定した](workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types-audit.md)を参照。

操作、検証、評価の範囲は[図のつながりで案内の順位と棚の分類を考えた](workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points-audit.md)を参照。

操作、検証、評価の範囲は[天気に合わせて二つの予測を混ぜた](workshop-combine-specialists-with-a-gate-and-check-its-routing-audit.md)を参照。

操作、検証、評価の範囲は[規則の複雑さから、初めて見る例での誤りを考えた](workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers-audit.md)を参照。

操作、検証、評価の範囲は[推薦を同じ試験で比べ、履歴が足りない場合を調べた](workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings-audit.md)を参照。

操作、検証、評価の範囲は[小さな仕事とまとめた計算で、装置の選び方を変えた](workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer-audit.md)を参照。
