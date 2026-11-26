# 文庫の「宝石の最大値を末尾から確定する」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 14a に対応する。冒険では森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 構築 | 子を持つ位置を逆順に選んで調整する。一つの親を調整する時点で、左右の子が根となる部分はすでに最大ヒープ。根だけを調整すると、親より大きい子が残る反例を試す。 |
| 取り出し | 未確定部分の根と末尾を交換し、末尾を確定してから、残りの根を調整する。どこまでが最大ヒープで、どこからが昇順で確定済みかを毎回確認する。 |
| 安定性 | 2A・2B・1 から、根と末尾を交換して 1・2B・2A にする。親と子の値が等しいときに交換を避けても、同値の順序が変わる例を確認する。 |
| 比較回数 | ７・15・31・63枚の昇順入力で、構築は８・22・52・114回、取り出し後の調整は13・55・169・467回。値の比較だけを数え、既存エンジンの交換のための画面処理、描画や記録の時間は含めない。 |

配列の０始まりの位置 i の子は 2i+1 と 2i+2。その位置が未確定範囲内にある場合にだけ子として調べる。構築時に親から下降できる段数を合計すると n 未満になる。１始まりで数えると、h 段下に左端の子孫を持つ節は ⌊n/2ʰ⌋ 個で、各 h≥1 の個数を足して上界を求められる。１段で比較は最大２回なので構築は O(n)。各取り出しは根から下へ高々 O(log n) で、全体の上界は O(n log n)。比較整列の決定木による最悪時の下界と合わせて Θ(n log n) となる。実用の反復実装では同じ配列と定数個の作業変数で実行できる。ゲームは操作履歴と試行途中の状態を表示用に保持する。[Princeton のヒープと優先度付きキュー](https://algs4.cs.princeton.edu/24pq/) · [Princeton の Heap 実装](https://algs4.cs.princeton.edu/code/edu/princeton/cs/algs4/Heap.java.html)

手順の選択、順序付け、比較結果と反例で理解を確かめる。一般のコードや証明を自由に書く能力、最適化した実装の測定、実機のメモリ消費は直接評価しない。

`tests/archive-heap-work.test.js` は短い配列を全列挙し、整列後の順序、札の保存、最大ヒープの親子関係、確定済みの部分への影響を検査する。別に実装した計数と比較し、全選択と進行判定が一致することも確かめる。`tests/heap-sort.test.js` は既存の演習の操作と保存復元を検査する。`scripts/archive-heap-work.playwright.js` は Edge の213・390・1,200 pxで誤操作と正答、途中保存・再開、キーボード操作とフォーカス、達成と結末絵を確認する。`scripts/story-climax-journey.playwright.js` は新規開始からの到達を確認する。

結末絵は内蔵の画像生成を用い、`data/art/result-archive-heap-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Generate an original wide 16:9 watercolor anime fantasy storybook quest ending. Reference image is for Aoi's appearance and painterly style only. In an underground treasury room of the forest library, Aoi and a small adventurer slide a drawer of six gemstones safely closed after placing the largest ruby at the far end. Stones of graduated size with subtle glow sit in individual slots. A wooden display of branching ledges and sorting trays stands behind them, faded maps and warm amber lantern light, floor-level three-quarter view. The adventurer points proudly at the finished end of the drawer. Distinct composition and setting from reference. No legible text, numbers, charts, interface, logos, watermark.

</details>
