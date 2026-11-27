# 鏡を並べて光の行き先を調べる

観測所の依頼 `observatory-light-limits` は CS2023 の `MSF-Calculus` KA Core トピック 1 と、学習成果 1.a〜1.e（印刷ページ 192–193）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 数列と値の集合を区別する | `1,2,3,4,…` と `1,2,1,3,1,4,…` は、値を集めると同じ無限集合になる。三番目で値が異なるので数列は異なる。 |
| 数列の極限を示す | 任意の ε > 0 に対し、N = ⌊1/ε⌋ + 1 とすれば、n ≥ N で 0 < 1/n ≤ 1/N < ε。幅と等しくなる場合も比べる。 |
| 関数の極限を示す | x² の x→2 の極限を調べる。δ = min(1, ε/5) を選ぶと、0 < abs(x−2) < δ で 1 < x < 3。因数分解で出力の誤差が 5δ 以下になる。 |
| 等比級数の和を求める | 1/2ⁿ の部分和 Sₙ を２倍して Sₙ を引くと、中の項が消えて 1−1/2ⁿ が残る。日数を増やすと部分和が１に収束する。 |
| 二つの発散を比べる | 調和級数を 2ʲ⁻¹ + 1 から 2ʲ までに分けると、一つの区間で少なくとも 1/2 を足す。部分和に上限がない。対して数列 (−1)ⁿ は二つの値を往復する。 |
| 二つの不定形を解く | (x²−4)/(x−2) は極限点を除いた範囲で約分して４。余弦の例は 0/0 が一度目の微分後も続き、二度目で cos x / 2 から 1/2。ロピタルの定理の条件を確認し、分子と分母を別々に微分する。 |

境界を含む誤答、項と部分和の混同、数例からの一般化、0/0 の誤読を選択と試行で検査する。任意の数列、一般の級数の収束判定法、任意の関数の極限、自由な証明や数式の導出は評価範囲外。既存の関連例は[微積分の対応表](coverage-msf-calculus.md)を参照。

[計算と進行のテスト](../tests/observatory-light-limits.test.js)で開始番号、部分和、下限と進行を確認する。[ブラウザーの検証](../scripts/observatory-light-limits.playwright.js)では幅 213・390・1200 px で表、誤答、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenStax の数列](https://openstax.org/books/calculus-volume-2/pages/5-1-sequences)
- [OpenStax の級数](https://openstax.org/books/calculus-volume-2/pages/5-2-infinite-series)
- [OpenStax のロピタルの定理](https://openstax.org/books/calculus-volume-1/pages/4-8-lhopitals-rule)
