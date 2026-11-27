# 水晶の明るさに曲線を合わせる

観測所の依頼 `observatory-curve-fit` は、CS2023 の `MSF-Statistics` の KA Core トピック 5、CS Core 学習成果 2.c と、KA Core 学習成果 4.a–4.e、5.d、6.c（原典の印刷ページ 190–191）を扱う。ほかのモデルを比べる場面は [主成分と予測器の検証](msf-statistics-pca-model-audit.md) に記録している。

| 場面 | 操作と確認 |
|---|---|
| 尤度と最小二乗 | 予測を `a+bx+cz` とする。独立で平均０、分散１の正規誤差では、負の対数尤度が定数に残差二乗和の半分を加えた式になる。 |
| 最尤の係数 | 説明行列 X は列 1、x と z。x は −2、−1、0、1、2。z は 2、−1、−2、−1、2。観測 y は 4、0、3、8、10。正規方程式 `XᵀXβ = Xᵀy` の左の対角は (5,10,14)、右辺は (25,20,14)。係数は (5,2,1)。 |
| 射影と残差 | 最尤の予測は (3,2,3,6,11)。残差 (1,−2,0,2,−1) は三列すべてと直交する。例えば係数 c を１から０に変えると、二乗誤差は10から24。予測を変えた方向と残差が直交し、差の二乗が残差二乗和に加わる。 |
| 事前分布を使う | c の事前分布は平均０、分散 1/14 の正規分布。a と b には罰を掛けない。負の対数事後密度から定数と共通の係数 1/2 を除くと、残差二乗和に `14c²` を足した目的関数になる。 |
| 最大事後の係数 | c の傾きを零とする `2(14c−14)+28c=0` から c=1/2。ほかの列とは直交するので係数 (5,2,1/2) を得る。罰付き目的値は最尤の係数で24、最大事後で17。 |
| 曲線に当てはめる | z を `x²−2` として列を作る。x については曲線で、係数 a、b、c に関しては線形回帰として扱える。 |
| 二つの手順を組む | 二乗の列を作り、罰０と14で当てはめ、新しい x=3 へ適用する順に札を並べる。予測は１８と１４.５、別に測った１５との二乗差は９と０.２５。 |

4.e の実装は、演算を順に組んで２つの当てはめを実行する代替評価とする。行列が直交する固定例を使う。任意のデータや次数でプログラムを書くこと、多重共線性の処理、他の事前分布を選ぶこと、自由記述による導出、訓練範囲外への一般化は評価範囲外。

[計算と進行のテスト](../tests/observatory-curve-fit.test.js)で、最尤と最大事後の解、残差と直交性、順序の選択、開放条件を確認する。[ブラウザーの検証](../scripts/observatory-curve-fit.playwright.js)では幅 213・390・1200 px で、計算結果、順序と表、誤答、保存と再開、キーボード操作、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stanford CS229 の線形回帰と尤度](https://cs229.stanford.edu/notes_archive/cs229-notes-all/cs229-notes1.pdf)
- [Stanford CS229 のベイズ推定と正則化](https://cs229.stanford.edu/notes_archive/cs229-notes-all/cs229-notes5.pdf)
- [MIT OpenCourseWare の部分空間への射影](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/pages/least-squares-determinants-and-eigenvalues/projections-onto-subspaces/)
