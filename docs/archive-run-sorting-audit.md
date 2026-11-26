# 文庫の「整っている巻物の列を生かす」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 12b と印字91頁の AL-Complexity 2b-iv に対応する。冒険では森の文庫の「文庫と橋を手入れする」から開く。

| 対象 | 操作と解説 |
| --- | --- |
| AL-Foundational 12b | TimSort の考え方を使い、自然に整っている昇順・厳密な降順の列を見つけ、降順を反転し、短い列を安定な二分挿入で伸ばす。同値は左から取って隣接列を安定に併合する。８・４・４枚では最初の併合を２通り試し、書き戻しが合計28枚か24枚か比べる。マージソートの書き戻しと、比較の基準で偏りうるクイックソートも比較する。 |
| AL-Complexity 2b-iv | マージソートで隣の組を併合する段数と、各段で書き戻す枚数を４・８・16・32枚で調べる。結果は８・24・64・160枚。２のべきでは各段で n 枚を処理し、各段で列が倍の長さになるため段数は log₂ n。端に組の相手がない列はその段では書き戻さない。 |

昇順に整った７枚を既存の３分割クイックソートで分類すると、毎回先頭を基準にした場合は21回、中央位置を基準にした場合は10回。各基準以外の札をどの組へ入れるかを１回の分類として数える。中央にある札が値の中央値とは限らない。値がすべて異なり、各分割で基準を一様に選ぶ場合の期待時間は Θ(n log n) で、端の値を選び続ける場合は Θ(n²)。[Princeton のクイックソート講義](https://www.cs.princeton.edu/courses/archive/spring16/cos226/lectures/23Quicksort.pdf)

TimSort の場面は [CPython 3.10 系の設計文書](https://chromium.googlesource.com/external/github.com/python/cpython/%2B/refs/tags/v3.10.0b3/Objects/listsort.txt) を参照した。厳密な降順だけを反転すれば同値の順序を壊さない。短い列を伸ばす二分挿入では、同値の札のうち最後の札の後ろに置く。既存の実装の計算量は [Auger らの解析](https://arxiv.org/abs/1805.08612) を参照した。ゲームでは目で追えるよう列の最小長を４にし、併合は全体を別の置き場へ書き戻す。実装固有のスタック規則や、ギャロッピングによる比較の省略は再現していない。

規則の選択、途中状態、反例、計数からの理由の選択で理解を確かめる。自由な実装と証明、乱択の期待値の導出、実際のライブラリーの所要時間やメモリ量は直接評価しない。

`tests/archive-run-sorting.test.js` は３値を用いた短い列を全列挙し、列の長さ、自然な降順の条件、安定性、最終順を確認する。２通りの併合の費用、比較測定、全選択と進行判定、保存形式も検査する。`scripts/archive-run-sorting.playwright.js` は Edge の213・390・1,200 pxで、誤操作の結果、途中保存・再開、キーボードとフォーカス、結末絵を確認する。`scripts/story-climax-journey.playwright.js` は新規開始からの通し確認に使う。

結末絵は内蔵の画像生成を用い、`data/art/result-archive-run-sorting.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Generate an original wide 16:9 watercolor anime fantasy storybook quest ending. Reference for character Aoi (dark teal sleeves, ochre cloak, brown hair in loose bun) and painterly style only. Overhead three-quarter view of the forest archive's round walnut sorting table on an upper balcony: Aoi and the apprentice have merged two already ordered rows of colored wax-sealed scrolls into one tidy row in a long wooden tray. Two smaller emptied trays to the sides, papers with decorative abstract patterns, late afternoon sunlight, stained-glass reflections and forest outside. Hands carefully positioning the last scroll. Distinct composition and subject from reference. No legible text, numbers, charts, interface, logos, or watermark.

</details>
