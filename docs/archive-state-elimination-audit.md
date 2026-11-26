# 文庫の「門の表を一枚の規則にまとめる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93〜94頁の AL-Models のトピック2a・3と学習成果15に部分対応する。森の文庫の「文庫と橋を手入れする」から開く。[正規表現の演習](archive-regex-work-audit.md) と [部分集合構成の演習](archive-gate-states-audit.md) に続き、決定性有限オートマトンから正規表現への変換を扱う。

| 場面 | 操作と解説 |
| --- | --- |
| 入口と出口 | A が開始と受理を兼ねる。新しい入口から A へ、A から新しい出口へ、印を読まない道を置く。先に a を要求すると空の列を拒否する。B を出口につなぐと b も通る。 |
| B を消す | B に入る b、B を回る a の繰り返し、A に出る b をつなぐ。B を経由しない元の a の道も残す。bb・bab・baab と a は A から A への新しい辺に含まれる。 |
| A を消す | A への出入りで読む印はない。A に戻る道を０回以上使えるので、空の列や aa も通る。 |
| A を先に消す | A だけを経由する道が最初から出口へつながる。B を経由する道を別に作り、二つを合わせる。式は変わり、通れる並びは同じ。 |

状態 k を消すとき、残る任意の状態 i と j の間に、既存の辺と「i から k へ入り、k を０回以上回り、k から j へ出る」辺の両方を残す。k を経由する道はその最初と最後の訪問の間を繰り返しとしてまとめられる。これにより、状態を消す前後で、残った状態間の印の並びが保たれる。ε は印を読まない道であり、∅ は道がないことを表す。[Stanford CS103 の状態除去の教材](https://web.stanford.edu/class/archive/cs/cs103/cs103.1262/guide_to_state_elimination)

例の門は b の偶奇を記録し、偶数なら通す。B を先に消した式は `(a | ba*b)*`、A を先に消した式は `a* | a*b(a | ba*b)*ba*`。演習画面では印の列を複数試す。テストでは、両方の式をオートマトンに変換してから元の門と状態の組を探索し、任意の長さで受理が一致することを確認する。自由な式の記述、任意の門での変換、自由な証明、他の形式言語での等価性の説明は評価外とする。

`tests/archive-state-elimination.test.js` で二つの除去順、誤った規則の反例、全選択、保存中の選択を確認した。`scripts/archive-state-elimination.playwright.js` で Edge の213・390・1,200 pxで、試行、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-state-elimination.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original landscape 16:9 richly textured watercolor anime fantasy illustration for CSQuest. Use the supplied artwork only as a reference for the blonde young adventurer wearing a weathered feathered hat, the brunette librarian Aoi in an ochre cloak, and the painterly style. Entirely new scene in a circular tower room at dusk, high oblique view. Aoi and the adventurer are rolling up an old sprawling parchment map, their other hands laying one small clean strip of parchment across a scale model of a lamp-lit rope bridge. The strip is blank. A small group of relaxed travelers crosses the real bridge glimpsed through a round high window, and only two lanterns remain lit along its ends. Deep forest blue, rose sky, quiet sense of completion. Sharp readable figures, warm lantern glow. No written words, numbers, logos, watermarks, diagram arrows or interface.

</details>
