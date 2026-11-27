# 花壇の道具と荷物を確かめる

庭園の依頼 `garden-delivery-ledger` は、CS2023 の `MSF-Linear` の CS Core 学習成果 1.b と KA Core 学習成果 3.e（原典の印刷ページ 191）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 運ぶ矢印を足す | `u=(2,1,−1)`、`v=(−1,3,2)`、`w=(0,−2,4)` を足す。順番と括弧を変えても `(1,2,5)`。零ベクトルを足せば元の値が残り、逆向きを足せば零になる。 |
| 倍率を掛ける | `−2(u+v)=(−2u)+(−2v)=(−2,−8,−2)`。`2(−3u)=−6u`。`u+u+u=(1+1+1)u` も確かめる。 |
| 成分の数が増えても成り立つ性質 | n 個の実数成分の和と実数倍も n 個の実数成分。０倍は零、１倍は元のベクトル。各成分に実数の同じ法則を適用する。 |
| 種の小袋と球根を数える | 青い袋の数を x、赤い袋の数を y とおく。報告から `2x+y=10` と `x+3y=15` を選び、値を代入して照合する。 |
| 袋と球根を数える | 一袋をどちらの色でも一つと数える。 `x+y=7` と `x+3y=15`。差から `2y=8`、したがって `(x,y)=(3,4)` と分かる。 |
| 報告の単位をそろえる | 小袋一つが種２粒なら `4x+2y=20` は `2x+y=10` と同じ条件。右辺が21なら両方を満たす袋の組は存在しない。 |

代替評価では、性質と式を選び、同じ入力で得られる計算結果や矛盾を比較する。実数ベクトルの性質を白紙から列挙すること、定理の証明、変数も式も示されていない文章からモデルを自由に構成することはこの依頼の評価範囲外。

[計算と進行のテスト](../tests/garden-delivery-ledger.test.js)で、計算、誤答と正答、前の依頼からの開放を確認する。[ブラウザーの検証](../scripts/garden-delivery-ledger.playwright.js)では幅 213・390・1200 px で、選択の保存と再開、試行結果、キーボード操作、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Georgia Tech Interactive Linear Algebra のベクトル](https://textbooks.math.gatech.edu/ila/vectors.html)
- [Georgia Tech Interactive Linear Algebra の行列方程式](https://textbooks.math.gatech.edu/ila/matrix-equations.html)
