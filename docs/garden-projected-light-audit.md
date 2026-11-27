# 二本の光で目標の色に近づける

星読みの庭園の「光の広がりを調べる」で２件を終えると、`garden-projected-light` が開く。作れる色の調整量は u=(1,1,0) と v=(1,0,1) が張る平面で、目標は b=(4,1,0)。

| CS2023 原典（印字191頁） | 体験と判定 |
| --- | --- |
| MSF-Linear KA Core トピック5 | 二方向の重なりを除いて直交する基底を作り、目標を平面に射影する。内積と誤差の二乗和で結果を比較する。直交補空間は直前の「三つの灯りで二つの門を静める」で操作する。 |
| MSF-Linear KA Core 学習成果5.a | 代替評価。v から u 方向の射影を取り除く係数を選び、残りが u と直交することを試す。二本目が最初の２倍なら残りが零になるので、新しい基底のベクトルに加えない。 |
| MSF-Linear KA Core 学習成果5.b | 代替評価。点 p が平面にあり、残差 b−p が平面のすべてのベクトルに直交するという条件を選ぶ。 |
| MSF-Linear KA Core 学習成果5.d | 代替評価。直交基底 u,(1,−1,2) に対する係数 2.5,0.5 から、射影点 (3,2,1) を求める。直交しない u,v に対しては正規方程式で係数 (2,1) を選び、同じ点に達する。 |
| MSF-Linear KA Core 学習成果5.e | 代替評価。射影点の残差 (1,−1,−1) の二乗和は３。射影点から平面内を移動すると、最初の残差と直交する移動の長さの二乗が加わる。符号付きの残差の和が０でも、二乗和が 3.5 になる別候補を試す。 |

調整量は実数で、二方向の線形結合を自由に取れるという模型。二乗誤差はこの依頼で選んだ距離の基準。実装置の明るさの制限や、人が感じる色の差の評価は範囲外。プレイヤーは式の札と係数を選び、任意の次元での演算、数値計算の安定性、自由な証明は評価しない。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[MIT のグラム・シュミットと最小二乗解法](https://ocw.mit.edu/courses/18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/resources/lecture-9-four-ways-to-solve-least-squares-problems/)。
- `tests/garden-projected-light.test.js` は重なりが除けた内積、従属の場合、二つの基底での同じ射影、残差の和と二乗和の違い、開放と進行を確認する。
- `scripts/garden-projected-light.playwright.js` は幅213・390・1200pxのローカルの Edge で、誤答と修正、キーボード、選択の保存・再開、結末と達成状態を確認する。
