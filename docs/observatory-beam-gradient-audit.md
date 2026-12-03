# 二つのつまみで光の高さを調べる

二つのつまみの移動量と向きを変え、高さを測り直す。単位方向での変化、接線方向へ有限の距離を動かす場合、溝をたどる速さと二つの測定値の変化を試す。

観測所の依頼 `observatory-beam-gradient` は、CS2023 の `MSF-Calculus` KA Core トピック 6 と学習成果 6.a・6.b（印刷ページ 193–194）に対応する。勾配を使う最適化は別の場面で評価する。

| 場面 | 操作と確認 |
|---|---|
| 一つずつ動かす | f(x,y)=x²+xy+2y² の偏微分は 2x+y と x+4y。点 (1,1) の差商は 3+h と 5+2h。幅を変えて片方だけを動かす意味を調べる。 |
| 単位方向を取る | (3,4) を (3/5,4/5) にして勾配 (3,5) と内積を取ると 29/5。勾配方向の傾きは √34 で、単位方向の中で最大になる。 |
| 等高線の接線を選ぶ | (5,−3) は勾配に直交し、その方向微分は０。有限の変位 (0.5,−0.3) では高さが 4 から 4.28 に変わる。 |
| 曲線に沿うスカラー値を微分する | r(t)=(t,t²) の時刻１で速度 (1,2)、そこでの高さの勾配は (3,5)。内積は13。f(t,t²) を展開して直接微分しても13。 |
| 二つの出力の変化率を求める | F(x,y)=(x²+y, xy) の各出力の勾配を行へ並べ、点 (1,1) で行 (2,1)、(1,1) のヤコビ行列。入力速度 (1,2) を掛けると出力の変化率は (4,3)。 |

選択と試行で、偏微分と全体の変化、方向微分と曲線に沿う微分、スカラーの勾配と複数出力の行列を区別する。任意次元での導出、高階偏微分、微分の存在条件、自由な式と説明は評価範囲外。

[計算と進行のテスト](../tests/observatory-beam-gradient.test.js)で偏微分、方向に沿う変化の固定例、曲線に沿う微分を有限差分と比較する。[ブラウザーの検証](../scripts/observatory-beam-gradient.playwright.js)では幅213・390・1200・1280pxで操作に応じた高さの変化、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenStax の偏微分](https://openstax.org/books/calculus-volume-3/pages/4-3-partial-derivatives)
- [OpenStax の多変数の連鎖律](https://openstax.org/books/calculus-volume-3/pages/4-5-the-chain-rule)
- [OpenStax の方向微分と勾配](https://openstax.org/books/calculus-volume-3/pages/4-6-directional-derivatives-and-the-gradient)
- [OpenStax のベクトル値関数の微分](https://openstax.org/books/calculus-volume-3/pages/3-2-calculus-of-vector-valued-functions)
