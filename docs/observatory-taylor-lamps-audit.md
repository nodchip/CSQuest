# 少ない計算で灯りの変化を見積もる

観測所の依頼 `observatory-taylor-lamps` は、CS2023 の `MSF-Calculus` KA Core トピック 5 と学習成果 5.a・5.b（印刷ページ 193）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 係数を求める | 中心 a で k 階微分した値を合わせると、k 次項の係数は中心の k 階導関数を k! で割った値。有限の多項式と無限の級数を区別する。 |
| 指数関数を近似する | 中心０で各階の導関数が１なので、３次なら 1+x+x²/2+x³/6。x=0.25 の近似と誤差を次数別に比較する。 |
| 誤差を見積もる | ３次までの剰余を、中心と評価点の間での４階導関数の上限 M を使って M×abs(x)⁴/4! 以下とする。x=0.25 と x=1.5 で誤差の増え方を読む。x を固定して次数を上げれば階乗によって剰余が０に近づく。 |
| 正弦の近似を作る | 導関数が四つの式を巡るので、中心０で偶数次は消え、５次までの式は x−x³/6+x⁵/120。x=0.5 ラジアンの近似を比較し、誤差は 0.5⁶/6! 以下。 |
| 中心を動かす | eˣ の x=1 での各導関数は e。x−1 を使って展開し、x=1.25 で中心０の２次と誤差を比べる。 |
| 収束範囲を検査する | 1/(1−x) から３次までの等比和を引く例と一般の残り xⁿ⁺¹/(1−x) を読む。abs(x)<1 で収束し、x=−1 の部分和は１・０を往復する。 |

試行と選択で、係数の導出、近似値、誤差の上限、収束範囲を確認する。任意の関数についての剰余の証明や収束半径の導出、浮動小数点誤差の保証、自由な計算は評価範囲外。

[計算と進行のテスト](../tests/observatory-taylor-lamps.test.js)で係数、実際の誤差と上限、中心と開放条件を確認する。[ブラウザーの検証](../scripts/observatory-taylor-lamps.playwright.js)では幅 213・390・1200 px で表、誤答、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenStax のテイラー級数と剰余](https://openstax.org/books/calculus-volume-2/pages/6-3-taylor-and-maclaurin-series)
- [OpenStax のテイラー級数の応用](https://openstax.org/books/calculus-volume-2/pages/6-4-working-with-taylor-series)
- [OpenStax のべき級数の性質](https://openstax.org/books/calculus-volume-2/pages/6-2-properties-of-power-series)
