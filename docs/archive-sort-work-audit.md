# 文庫の「魔石の並べ方と手間を調べる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 12a と印字91頁の AL-Complexity 2b-v に対応する。冒険で森の文庫へ行き、「文庫と橋を手入れする」から依頼を開く。挿入ソートと選択ソートは、従来の魔石の練習と同じ実装を使う。

| 対象 | 操作と解説 |
| --- | --- |
| AL-Foundational 12a | 挿入ソートで、厳密に大きい札だけを追い越す規則と同値も入れ替える規則を比べる。処理が１枚進むごとに整列済みの部分を調べる。選択ソートは同値なら最初の最小候補を選び、未整列部分の先頭と交換する。同値の順序が変わる列を選び、交換後の途中状態を見る。昇順・逆順で両手法の比較回数を調べる。 |
| AL-Complexity 2b-v | 次に並べる札の比較回数を数える規則を選び、４・８・16・32枚の入力で試す。選択ソートは段階ごとに n−1、n−2、…、１回、逆順の挿入ソートは１、２、…、n−1回。いずれも合計 n(n−1)/2 回で、最悪比較回数は Θ(n²)。昇順の挿入ソートの n−1 回と比較する。 |

小さい値を前に置く整列でも、同じ値の札が受け取り順を保つとは限らない。選択ソートは 2A・2B・1 の最初の交換で 1・2B・2A になる。挿入ソートでは左隣が厳密に大きい限り交換すれば、どの交換でも同値の二枚の前後関係を変えない。各回で整列済み部分が１枚広がる。選択ソートではある段階で未整列部分の最小が確定する。札の値を比べる回数を数え、左端かどうかの判定や交換回数、実際の所要時間は含めない。

規則の選択、反例の選択と実行、計数の解釈で理解を確かめる。自由なコード記述、別の実装に対する評価、文章や数式で正しさや計算量を証明する力は直接評価しない。

`tests/archive-sort-work.test.js` は短い入力の全配置で完成順、同値の相対順、各途中状態、比較回数を検査し、全選択で試行と進行判定が一致することを確認する。`scripts/archive-sort-work.playwright.js` は幅213・390・1,200 pxの Edge で反例、正答、キーボード操作とフォーカス、途中保存・再開、達成と結末絵を確認する。新規開始から結末までの確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-sort-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Generate an original wide 16:9 illustration for a fantasy storybook quest ending. Existing painting is a reference for Aoi (brown hair in a loose bun, dark teal sleeves, ochre cape) and the hand-painted watercolor anime aesthetic only. At the forest library intake bench, show a tidy graduated row of translucent colored magic crystals of varying sizes. Two adjacent identical pale blue crystals have matching size but a different small paper ribbon tied to each, one teal and one ochre. Aoi and the apprentice check the row together as she slides an empty wooden crate back under the bench. Low side perspective along the glowing row, warm morning light and dark forest boughs outside, detailed quiet workshop textures. Distinct scene and perspective from reference. No digits, readable text, charts, UI, logos or watermark.

</details>
