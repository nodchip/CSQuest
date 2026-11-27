# 精霊の速さがどう変わるか調べる

観測所の依頼 `observatory-pulse-rates` は、CS2023 の `MSF-Calculus` KA Core トピック 2 と学習成果 2.a〜2.e（印刷ページ 193）に対応する。既存の[差商と瞬間の速さ](endgame-derivative-pulse-audit.md)では、時刻２で前後の平均速度を実測する。ここでは複数の時刻で使える式を組み立て、法則を適用する。

| 場面 | 操作と確認 |
|---|---|
| 差商から導関数を作る | p(t)=t² について、位置の差を h(2t+h) に整理し、h≠0 の範囲で約分してから h→0 とする。手順を順番に並べて p′(t)=2t を求める。 |
| 導関数を読む | 時刻１と３で傾きは２と６。時刻３では h=−0.1 と h=0.1 の差商は 5.9 と 6.1。位置の値と、その点の傾きを返す関数を区別する。 |
| 折り返しの前後を調べる | p(t)=abs(t−2) の時刻２で差商は abs(h)/h。左右の極限は−１と１。位置が連続でも、両側から同じ傾きに近づかなければ導関数は存在しない。 |
| 和と積の規則を使う | t² eᵗ + sin t を微分。積の一方ずつを微分して 2t eᵗ + t² eᵗ を得て、和の規則で cos t を足す。 |
| 商の規則を使う | (t²+1)/(t+1) で分母の変化による項を引き、分母を二乗する。t=1 で変化率は 1/2。t=−1 は元の式の定義域から外れる。 |
| 合成と二階微分を使う | p(t)=3 sin(2t) + ln(1+t) の速度と加速度を求める。外側の導関数を内側の値で評価して内側の導関数を掛ける。時刻０の位置・速度・加速度は 0、7、−1。角度はラジアン。 |

順序札と選択で、定義から計算し、規則の違いを使い分ける。位置の測定から任意の関数を推定すること、任意の式を自由に微分すること、さまざまな不連続点の分類、一般の定理の証明や自由記述は評価範囲外。

[計算と進行のテスト](../tests/observatory-pulse-rates.test.js)で差商を元の定義式から確認し、独立な中心差分で合成関数の一階・二階の導関数を照合する。[ブラウザーの検証](../scripts/observatory-pulse-rates.playwright.js)では幅 213・390・1200 px で誤答、順序札の途中保存、キーボード操作、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenStax の導関数](https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
- [OpenStax の微分規則](https://openstax.org/books/calculus-volume-1/pages/3-3-differentiation-rules)
- [OpenStax の連鎖律](https://openstax.org/books/calculus-volume-1/pages/3-6-the-chain-rule)
- [OpenStax の指数関数と対数関数の微分](https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
