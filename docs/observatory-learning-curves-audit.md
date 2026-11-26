# 観測所の「手本に合いすぎる予測を調べる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字71・74〜75頁の AI-ML 4a・6a、学習成果5・15・16に対応する。夢見の観測所で、回帰と前処理の依頼を達成すると「予測のばらつきを調べる」から開ける。

| 場面 | 操作と解説 |
| --- | --- |
| 予測方法を比べる | ４時点に対し一定値、直線、１近傍を当てはめる。１近傍は訓練で誤差０、別測定で0.25。直線は訓練で0.175、別測定で0.075。一定値は時刻による違いを表せず、両方で誤差が大きい。 |
| 誤差の内訳 | 時刻１の真値は２。訓練のその時刻の観測値だけを、同確率で１または３に変える。一方、新しい測定には独立な ±0.5 の雑音が入る。予測平均のずれ、訓練を取り替えたときの予測の分散、測定の雑音を比べる。 |
| 学習曲線 | 実測アヤメの手本の数を４・８・16・32・60件に変える。１近傍の訓練の正解率は全て100％、検証は75・75・95・95・95％。別の手本を８件選ぶと、同じ検証で85％。長さの境界の結果も比較する。 |
| 対処を考える | 訓練と検証で差が大きいときは、単純化・複雑さの制限・代表的な手本の追加を検証する。両方で誤差が大きいときは特徴や仮説空間も調べる。テスト用の記録は最後まで取り置く。 |

固定の入力で、同じ手順を違う訓練集合に適用した予測の平均と真値の差を二乗すると、バイアスの二乗になる。その平均からの予測の散らばりが予測の分散。独立で平均０の測定雑音を加えた場合、三つを足すと新しい測定の期待二乗誤差になる。演習の１近傍は0・1・0.25の和で1.25、直線は0・0.09・0.25の和で0.34。実装では、二つの訓練結果と二つの雑音を組み合わせた４通りの二乗誤差を直接平均して、この分解と照合する。[Stanford CS229 のバイアス・分散](https://cs229.stanford.edu/section/error-analysis.pdf)

学習曲線は、固定した同じ検証セットで訓練の件数を変えた結果。最初と最後の記録の選択は、学習に使う各種の件数をそろえたまま、選ぶ記録の違いを比較する。曲線の値は画面に文章でも載せる。架空の明るさの例と、公開済みのアヤメの教材用分割を用いた代替評価。一般の仮説空間の大きさの証明、独立した将来データ、自由なモデルの調整・説明は評価外とした。[scikit-learn の学習曲線](https://scikit-learn.org/stable/modules/learning_curve)

`tests/observatory-learning-curves.test.js` と既存の学習曲線のテストで、当てはめ、誤差の分解、標本の選び方、全選択、途中保存を検証した。`scripts/observatory-learning-curves.playwright.js` で Edge の213・390・1,200 pxで、試行、学習曲線の描画と値、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。学習曲線は通常の Canvas 2D を使い、実線と破線の意味をキャプション、数値を隣接する本文で提供する。

結末絵は内蔵の画像生成で作り、`data/art/result-observatory-learning-curves.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original landscape 16:9 richly textured watercolor anime fantasy ending for CSQuest. Reference for Sena in glasses and midnight-blue star-patterned clothes and young traveler in a feathered hat and painted style only. Entirely new composition on a sloped outdoor staircase near the observatory. The pair has completed a teaching demonstration: they pull a smooth curved gold cord across a series of blue marker pegs, whilst a deliberately overly zigzag silver cord lies loose on a kneeling board. A few separate spare crystal pegs are set apart. Sena and traveler share a quiet smile, the slate terrace glows with fresh rain and sunrise, close low-angle view, saturated violets and warm amber, lively visual story. No text, written numbers, logos, graphs with axes or UI.

</details>
