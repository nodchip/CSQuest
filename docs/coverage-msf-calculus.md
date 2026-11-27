# MSF-Calculus：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.192–194。[既存の調査](msf-calculus.md)と依頼・テストを照合。状態は[追跡方法](coverage-status.md)に従う。すべて KA Core。例示成果は親の見出しを数えず a 等の子項目を単位とする。一般の計算、証明、自由な説明は固定模型のクリアでは直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | 数列・級数・極限 | 検証済み | 二つの数列、数列と関数の極限、部分和の収束と発散、比の極限を操作で比較。 |
| 2 | KA Core | 一変数の導関数、計算規則と応用 | 検証済み | 差商から導関数を作り、両側の極限、和・積・商・連鎖律と三角・指数・対数、速度と加速度を比較。 |
| 3 | KA Core | 一変数の積分 | 検証済み | 分割の和、原始関数、基本定理、置換・部分積分、道のりと変位、密度の積分を固定例で扱う。 |
| 4 | KA Core | 媒介変数・極座標 | 検証済み | 楕円とサイクロイド、負の半径、らせんと原点を通る輪を、等しい縮尺の座標図と説明で比較。 |
| 5 | KA Core | テイラー級数 | 検証済み | 指数と正弦の展開、中心別の近似、剰余の上限、等比級数の収束範囲を比較。 |
| 6 | KA Core | 多変数微積分・偏微分・勾配 | 検証済み | 偏微分、方向微分、曲線に沿う連鎖律、複数出力を持つ関数とそのヤコビ行列を比較する。 |
| 7 | KA Core | 凸性・最適化・制約 | 検証済み | 凸性、局所と大域の最小点、勾配降下の刻み、制約に沿う方向と未定乗数、境界を比較。 |
| 8 | KA Core | 常微分方程式・オイラー法・応用 | 検証済み | 初期値、積分、安定性、連立した更新、擬似乱数による積分とばらつきを比較。 |
| 9 | KA Core | 機械学習等への応用 | 検証済み | 二関節の順・逆運動学と特異姿勢、直線回帰の勾配降下、確率変数の変換と密度を試す。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
| --- | --- | --- | --- | --- |
| 1a | KA Core | 無限集合と数列の違い | ゲーム内の代替評価を検証済み | 正の整数を順に並べる列と１を間に入れる列で、同じ無限集合と異なる数列を区別。 |
| 1b | KA Core | 極限の形式的定義 | ゲーム内の代替評価を検証済み | 任意の正の ε に対し、逆数列の開始番号 N と二次関数の近傍 δ を選び、範囲内の全ての値を評価。 |
| 1c | KA Core | 数列・級数の極限を導出 | ゲーム内の代替評価を検証済み | 1/n の誤差の上限と、等比部分和を２倍して差を取る手順で、二つの極限を選ぶ。 |
| 1d | KA Core | 収束と発散 | ゲーム内の代替評価を検証済み | 収束する等比級数、下限を積み重ねる調和級数、値が往復する数列を比較。 |
| 1e | KA Core | ロピタルの定理などを適用 | ゲーム内の代替評価を検証済み | 約分で求める比と、二度の適用で求める三角関数の比を比較し、定理の条件を確認。 |
| 2a | KA Core | 導関数を極限として説明 | ゲーム内の代替評価を検証済み | 平均変化率から極限を取り、折り返す点では左右の極限が異なるため導関数が存在しないことを確かめる。 |
| 2b | KA Core | 関数としての導関数 | ゲーム内の代替評価を検証済み | 位置からどの時刻にも使える傾きの関数を作り、異なる時刻の傾きや定義域を読む。 |
| 2c | KA Core | 極限から基本的な導関数を計算 | ゲーム内の代替評価を検証済み | 二次関数の差商の展開、非零の h の約分、極限を取る順序を並べ、時刻を変数として計算する。 |
| 2d | KA Core | 和・積・商の微分規則 | ゲーム内の代替評価を検証済み | 積と和を組み合わせた例と商の例で公式を使い分け、元の式の定義域を確認する。 |
| 2e | KA Core | 重要な関数の例を扱う | ゲーム内の代替評価を検証済み | 二次、指数、正弦、余弦と自然対数を扱い、連鎖律と二階微分で速度と加速度を求める。 |
| 3a | KA Core | 定積分と不定積分の定義 | ゲーム内の代替評価を検証済み | 符号付きの長方形の和を比べ、その極限と原始関数の集まりを区別する。 |
| 3b | KA Core | 積分規則を重要な関数に適用 | ゲーム内の代替評価を検証済み | 三角関数の合成に対する置換積分と、指数関数との積に対する部分積分を選ぶ。 |
| 3c | KA Core | 微積分の基本定理の利用 | ゲーム内の代替評価を検証済み | 端点を動かした積分の導関数と、固定区間に原始関数の端点差を使う手順を比べる。 |
| 3d | KA Core | 積分を問題に適用 | ゲーム内の代替評価を検証済み | 符号が変わる速度から変位と道のりを別々に求め、密度の面積を確率に結びつける。 |
| 4a | KA Core | 媒介変数による曲線 | ゲーム内の代替評価を検証済み | 楕円の時刻を変えた向きと速さを選び、車輪の縁で媒介変数の値から三点の位置を求める。 |
| 4b | KA Core | 極座標を適用 | ゲーム内の代替評価を検証済み | 負の半径や周期を含む位置を特定し、らせんの点や円の中心を直交座標へ変換する。 |
| 5a | KA Core | 重要な関数のテイラー級数を導出 | ゲーム内の代替評価を検証済み | 中心での導関数から係数を求め、指数、正弦、幾何級数の形になる逆数を固定例で導く。 |
| 5b | KA Core | テイラー級数を近似に適用 | ゲーム内の代替評価を検証済み | 次数と展開の中心で近似を比べ、第４・第６の導関数を使って誤差の上限を判断する。 |
| 6a | KA Core | 偏微分と勾配を計算 | ゲーム内の代替評価を検証済み | 混合項を含む二変数関数で片方ずつ差商と偏微分を求め、勾配と単位方向の内積を計算する。 |
| 6b | KA Core | ベクトル値関数と勾配表記 | ゲーム内の代替評価を検証済み | 曲線を成分別に微分し、スカラーの勾配または複数出力のヤコビ行列を速度に掛ける。 |
| 6c | KA Core | 最適化への応用 | ゲーム内の代替評価を検証済み | 二変数の勾配から誤差を減らす更新を選び、制約付きでは接方向、候補と境界の費用を調べる。 |
| 7a | KA Core | 積分にオイラー法を適用 | ゲーム内の代替評価を検証済み | 時間だけに依存する導関数 t² を左端で積み上げ、分割を変えて厳密値に近づく様子を確認する。 |
| 7b | KA Core | 一変数の微分方程式にオイラー法を適用 | ゲーム内の代替評価を検証済み | 冷却の初期値問題で更新倍率の符号と大きさを使い、刻み幅ごとの安定性や近似値を比べる。 |
| 7c | KA Core | 複数変数の微分方程式にオイラー法を適用 | ゲーム内の代替評価を検証済み | 回転の連立方程式を二座標同時に更新し、近似の半径を厳密な円の半径と比較する。 |

`tests/gradient.test.js`、`tests/derivative-limit.test.js`、`tests/product-growth.test.js`、`tests/integral-area.test.js`、`tests/polar-circle.test.js`、`tests/taylor-growth.test.js`、`tests/partial-gradient.test.js`、`tests/euler-growth.test.js` 等は各固定模型の一部を検査する。前提と出典は[既存の調査](msf-calculus.md)を参照。未照合は未実装の証拠ではない。

依頼1093は [Morris and Morris の数列の収束](https://math.libretexts.org/Bookshelves/Mathematical_Logic_and_Proof/Proofs_and_Concepts_-_The_Fundamentals_of_Abstract_Mathematics_(Morris_and_Morris)/05%3A_Sample_Topics/5.03%3A_Real_analysis-_convergent_sequences) を参考とし、n ≥ N の同値な定義を用いる。３つの幅の厳密な境界と以降の項の不等式、保存を `tests/sequence-limit.test.js` で検査。有限例の試行自体は任意の幅に対する証明ではない。

依頼1093の追加場面は [Dumas and McCarthy の数列と発散の例](https://math.libretexts.org/Bookshelves/Mathematical_Logic_and_Proof/Transition_to_Higher_Mathematics_(Dumas_and_McCarthy)/00%3A_Front_Matter/Source) を参考に、1/n の証明の順序と、(−1)ⁿ の３候補に対する反例を操作する。任意の実数候補に対する論拠を選択肢で扱うが、任意の数列や自由な証明は直接評価しない。旧達成は保持し、追加条件の確認は別に記録する。

依頼1099は [OpenStax のロピタルの定理](https://openstax.org/books/calculus-volume-1/pages/4-8-lhopitals-rule) と [CLP の結論できない例](https://math.libretexts.org/Bookshelves/Calculus/CLP-1_Differential_Calculus_(Feldman_Rechnitzer_and_Yeager)/04%3A_Applications_of_derivatives/4.07%3A_L%27Hopital%27s_Rule_and_Indeterminate_Forms)を参照。４つの固定例で不定形、微分可能性等の条件、導関数の比と元の比の区別を扱う。`tests/hopital-gates.test.js` で選択・途中記録と、振動する導関数の比の２部分列を検査。一般の証明や任意の関数の処理は未評価。

依頼1100は [OpenStax の原始関数](https://openstax.org/books/calculus-volume-1/pages/4-10-antiderivatives) と [広義積分](https://openstax.org/books/calculus-volume-2/pages/3-7-improper-integrals) を参照。５関数の原始関数・端点の差と、1/x を０で分けた広義積分の発散を比較する。`tests/integral-rules.test.js` は独立した数値微分・Simpson 積分および選択・途中記録を検査。固定例であり一般の積分法・自由な証明は未評価。

依頼1101は [OpenStax のベクトル値関数の微分](https://openstax.org/books/calculus-volume-3/pages/3-2-calculus-of-vector-valued-functions) と [多変数の連鎖律](https://openstax.org/books/calculus-volume-3/pages/4-5-the-chain-rule) を参照。r(t)=(t,t²) と f(x,y)=x²+y² の３時刻で速度、勾配、内積を比較し、確認後に２矢印を同倍率で図示する。`tests/curve-gradient.test.js` は独立した中心差分・内積・復元を検査。固定例で一般の関数や自由な証明は未評価。

依頼1163は [MIT の数値解法](https://ocw.mit.edu/courses/18-330-introduction-to-numerical-analysis-spring-2012/a9d2bd9be098f0ada172af40379a17cc_MIT18_330S12_Chapter5.pdf)を参考に、1162の３つの線形の風を再利用し、２座標をオイラー法で同時に更新する。時刻１で４・８・16分割の近似と既知の厳密解を比較する。`tests/euler-vector.test.js` は手計算・閉形式、誤差の比較と保存・達成を検査。一般の方程式や誤差・安定性の保証は未評価。

依頼1210は [OpenStax の数列](https://openstax.org/books/calculus-volume-2/pages/5-1-sequences)を参考に、番号を持つ列と異なる値の集合を区別する。有限の３番号の観察と全番号を定める規則を区別し、定数列・1/n・交互の列を比較する。`tests/sequence-set-lab.test.js` は表示用の項、判断と保存を検査。任意の集合・数列や自由な証明は未評価。

依頼 `observatory-light-limits` の操作、検証、評価の範囲は[鏡を並べて光の行き先を調べる](observatory-light-limits-audit.md)を参照。

依頼 `observatory-pulse-rates` の操作、検証、評価の範囲は[精霊の速さがどう変わるか調べる](observatory-pulse-rates-audit.md)を参照。

依頼 `observatory-stream-integrals` の操作、検証、評価の範囲は[水路を進む小舟の道のりを測る](observatory-stream-integrals-audit.md)を参照。

依頼 `observatory-orbit-lights` の操作、検証、評価の範囲は[回る灯りが描く軌道を選ぶ](observatory-orbit-lights-audit.md)を参照。

依頼 `observatory-taylor-lamps` の操作、検証、評価の範囲は[少ない計算で灯りの変化を見積もる](observatory-taylor-lamps-audit.md)を参照。

依頼 `observatory-beam-gradient` の操作、検証、評価の範囲は[二つのつまみで光の高さを調べる](observatory-beam-gradient-audit.md)を参照。

依頼 `observatory-lens-balance` の操作、検証、評価の範囲は[二つの腕でレンズの釣り合いを取る](observatory-lens-balance-audit.md)を参照。

依頼 `observatory-wind-simulation` の操作、検証、評価の範囲は[風に乗る灯りの行き先を予測する](observatory-wind-simulation-audit.md)を参照。

依頼 `observatory-mirror-arm` の操作、検証、評価の範囲は[二つの関節で鏡を目印に合わせる](observatory-mirror-arm-audit.md)を参照。
