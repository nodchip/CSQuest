# 鏡を通る光の向きを調べる

庭園の依頼 `garden-mirror-directions` は、CS2023 の `MSF-Linear` の KA Core 学習成果 7.c–7.h（原典の印刷ページ 192）に対応する。庭のあずまやで同じ光の変換を三回繰り返すときの結果を予測する。

| 場面 | 操作と確認 |
|---|---|
| 鏡の特性多項式 | A の行は (2,1)、(0,3)。`det(λI−A)=(λ−2)(λ−3)=λ²−5λ+6` の係数を選ぶ。 |
| 根と固有方向 | `λ=2` の固有空間は `y=0`、`λ=3` の固有空間は `y=x`。入力に A を掛けた結果と、選んだ倍率で伸ばした結果を比べる。 |
| 固有基底で対角化 | P の列を (1,0)、(1,1) とし、D の対角を 2、3 とする。積 `AP=PD` を計算する。同じ直線上の二本を選んだ場合はこの等式を満たしても P の逆行列が存在しない。 |
| 反復 | 元の座標 (2,1) は固有基底で (1,1)。倍率の三乗 8、27 を使うと元の座標で (35,27) になり、A を三回掛けても一致する。 |
| 重根の二例 | `B=((2,1),(0,2))` と `C=2I` の特性多項式はともに `(λ−2)²`。B の固有空間は直線、C は平面。C なら固有ベクトルを二本選んで対角化できる。 |
| 基底の順序を変える | P の列を逆順にすると、`P⁻¹AP` の対角も 3、2 の順になる。 |

選択、計算結果の照合、反例の比較で、与えられた例の計算と理由を判断できるかを確かめる。任意次元で計算手順を組み立てる力、複素固有ベクトルを使う対角化、対角化定理の証明、自由記述による説明はこの依頼の評価範囲外。

[計算と進行のテスト](../tests/garden-mirror-directions.test.js)で、固有基底を入れ替えたときの行列、三回の変換、誤答、開放条件を確認する。[ブラウザーの検証](../scripts/garden-mirror-directions.playwright.js)では幅 213・390・1200 px で、試行結果、誤答、選択の保存と再開、キーボード操作、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT OpenCourseWare の対角化と行列の累乗](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-22-diagonalization-and-powers-of-a/)
- [Georgia Tech Interactive Linear Algebra の対角化](https://textbooks.math.gatech.edu/ila/diagonalization.html)
