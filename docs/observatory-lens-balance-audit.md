# 二つの腕でレンズの釣り合いを取る

見本のレンズの誤差と別の台の高さを位置から求める。刻み幅を変えると、同じ初期状態から三歩進んだ結果を計算する。二本の腕の合計を保つ動き、重りの量、腕が３までしか動かない場合の境界を試す。式は結果の解説に記載した。

観測所の依頼 `observatory-lens-balance` は、CS2023 の `MSF-Calculus` KA Core トピック 7 と学習成果 6.c（印刷ページ 193–194）に対応する。[二つのつまみで光の高さを調べる](observatory-beam-gradient-audit.md)で求めた勾配の考え方を使う。

| 場面 | 操作と確認 |
|---|---|
| 凸な誤差を見分ける | J(x,y)=(x−4)²+2(y−2)²。任意の直線上の二階微分は、零でない方向 (u,v) で 2u²+4v²>0。狭義凸なので一つの大域最小点 (4,2) を持つ。 |
| 近くの谷と全体の底を比べる | g(x)=x⁴/4−x³/3−x²。導関数 (x+1)x(x−2) が負・正・負・正と変化する。−1 と 2 は局所最小で、値 −5/12 と −8/3 を比較して 2 が大域最小。遠くで g は発散し、x=0 は局所最大。 |
| 刻み幅を調べる | J の勾配降下を (0,0) から３歩。刻み 1/4 では誤差 24、4、1、0.25。3/4 では 24、36、129、512.25。目標からの各成分の差に掛かる倍率の絶対値で、両方が縮む範囲を判断する。 |
| 許される方向を選ぶ | K=x²+2y²、x+y=6、x,y≥0。内点の候補では接方向 (1,−1) との内積が０になり、勾配は制約の法線 (1,1) と平行。 |
| 未定乗数を使う | 2x=λ、4y=λ、x+y=6 を解くと (4,2)。費用24で、端点の72と36より小さい。線分に制限した費用の二階微分は６なので全体で最小。 |
| 制約を追加する | x≤3 のとき、許される区間の費用の導関数 6x−24 は負。端点 (3,3) で費用27となり、最小点が移る。 |

試行と選択で局所性、勾配法、実行可能な方向、等式制約と境界の扱いを比較する。任意次元の最適化、複数の不等式制約、非凸問題での大域解の探索、一般の収束証明、自由な計算は評価範囲外。

[計算と進行のテスト](../tests/observatory-lens-balance.test.js)で局所最小と大域最小、二つの更新幅、制約を変えた最小点を確認する。[ブラウザーの検証](../scripts/observatory-lens-balance.playwright.js)では幅 213・390・1200 px で途中値の表、誤答、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenStax の最大・最小問題](https://openstax.org/books/calculus-volume-3/pages/4-7-maxima-minima-problems)
- [OpenStax のラグランジュの未定乗数法](https://openstax.org/books/calculus-volume-3/pages/4-8-lagrange-multipliers)
- [Boyd と Vandenberghe の Convex Optimization](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf)
