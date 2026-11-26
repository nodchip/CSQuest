# 文庫の「宝石を数と桁と範囲で仕分ける」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 14b に対応する。冒険では森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 計数整列 | ０・１・２の個数を求め、各番号までの累積個数で最後の空き位置を決める。末尾から置く規則と先頭から置く規則の両方を試し、同値の到着順を比較する。４枚でも範囲が 0〜2 と 0〜999 では計数欄が３と1,000になる。 |
| 基数整列 | 一の位と十の位を調べる順を選ぶ。各桁で直前の並びを保つか逆にするかを切り替え、途中の結果と最終順、同じ番号の到着順を確認する。３桁なら10欄ずつ３回の仕分けが必要。 |
| バケット整列 | 0〜99 の札を25刻みの範囲で分け、箱ごとに安定な挿入ソートを行う。箱の中を整えずに集めると逆順が残る例を確認する。一箱２枚ずつのときと全８枚が一箱で逆順のときは、箱の中での値の比較が４回と28回になる。 |
| 計算量を比べる | 番号の範囲、桁数、箱の偏りを考慮する札を選ぶ。計数整列は O(n+k)（k は計数欄の数）、基数整列は O(d(n+b))（d は桁数、b は一桁の種類数）。数字の取り出しと配列の参照を定数時間とする。 |

計数整列の安定性は、同値の後着を先に右側へ配置することで保つ。基数整列は第 d 桁まで安定に仕分けると、下位 d 桁で整列した状態を保つ。十の位から始めて同じ操作を繰り返すと、最後に一の位が優先される。k が O(n) の場合や、d が一定で b が O(n) の場合に線形時間になる。[MIT の計数整列と基数整列の講義](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/bf7d79105762bf79bbc0925438e1468a_MIT6_006F11_lec07.pdf)

バケット整列では、各箱の枚数を mᵢ とすると、挿入ソートで各箱を並べる手間の上界は O(Σmᵢ²)。n 枚が独立に同じ確率で n 個の箱に入る場合、Σmᵢ² の期待値は n + n(n−1)/n = 2n−1 になる。これは、各札が自分自身と一度、残る札と同じ箱へ入るたびに一度ずつ寄与すると数えて求められる。仕分けと回収を含めて期待 Θ(n)。全札が逆順で一つに集中すると Θ(n²)。ゲームの比較回数に箱への割り当てと回収は含めない。[Mitzenmacher と Upfal による確率解析](https://www.cs.purdue.edu/homes/spa/courses/pg17/mu-book.pdf)

規則の選択と実行、反例の観察、費用が増える条件の選択で理解を確かめる。負数や任意長の符号化、自由なコード・確率式による証明、実機の時間やメモリは直接評価しない。

`tests/archive-distribution-work.test.js` は短い列の全配置を独立した安定順と比較し、累積境界、各桁の途中状態、箱の比較回数、正答判定と保存形式を検証する。`scripts/archive-distribution-work.playwright.js` は Edge の213・390・1,200 pxで誤操作と正答、途中保存・再開、キーボード操作とフォーカス、達成と結末絵を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を用い、`data/art/result-archive-distribution-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 watercolor anime fantasy storybook quest ending, using the supplied painting for Aoi's character and painterly style only. Forest archive dispatch alcove in soft rain light. Aoi and the apprentice guide the last clear jewel with a tied blank tag down a wooden chute into an orderly row of sorting bins, with a second row of trays sorted by size beyond. Low view along the wooden partitions with old stone arch, dripping window, warm lamps and jewel reflections. Clearly different composition and scene from reference, quiet accomplishment. No readable numbers, text, interface, logos, or watermark.

</details>
